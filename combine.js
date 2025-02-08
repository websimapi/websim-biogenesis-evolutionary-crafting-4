// combine.js - Handles combination logic, predetermined outputs, mutations, and sets generated recipes as permanent outputs.

import {
  selectedComponents,
  playerCurrency,
  globalRecipes,
  mutationOverrideChance,
  predeterminedCombos,
  getRoom,
  availableElements,
  availableBiologicals,
  availableEnergy,
  availableSpecials,
  availableEssence,
  availablePeople,
  availablePlaces,
  availableNexus,
  ownedRecipes,
  saveGameData,
  resortComponents,
  awardDiscovererCurrency,
  calculateTax
} from "./data.js";
import {
  updateCombinationUI,
  updateCurrencyUI,
  renderElementsPanel,
  renderBiologicalPanel,
  renderEnergyPanel,
  renderSpecialsPanel,
  renderEssencePanel,
  renderPeoplePanel,
  renderPlacesPanel,
  renderNexusPanel,
  renderMythicalPanel,
  showNewOutputOverlay,
  renderStore,
  renderGlobalCatalog
} from "./render.js";

// Add a component to the current combination (max 4 allowed)
export function addToCombination(component) {
  if (selectedComponents.length >= 4) {
    alert("You can only combine up to 4 components at a time.");
    return;
  }
  selectedComponents.push(component);
  updateCombinationUI();
}

// Remove a component from the combination by index.
export function removeFromCombination(index) {
  selectedComponents.splice(index, 1);
  updateCombinationUI();
}

// Calculate currency reward based on rarity and mutation status.
export function getCurrencyReward(creature) {
  const baseValues = { common: 10, rare: 20, legendary: 50, mythical: 100 };
  let base = baseValues[creature.rarity.toLowerCase()] || 5;
  let multiplier = Math.random() * 0.4 + 0.8;
  let reward = Math.floor(base * multiplier);
  if (creature.mutation) reward = Math.floor(reward / 2);
  return reward;
}

// Call the AI API to generate a new creature based on the selected components.
export async function getAIResponse(components, hasBiological) {
  try {
    const prompt = `You are a creative AI creature generator for the game BioGenesis: Evolutionary Crafting.
Combine the following components: ${components.join(', ')}.
${hasBiological
  ? 'Since one or more components are biological, prioritize generating a living creature with evolutionary depth.'
  : 'Since none of the components are biological, generate a basic elemental compound representing natural substances.'}
Respond with a JSON object with the following properties:
- name: string
- description: string
- svg: string (inline SVG)
- category: string (either "element", "biological", "energy", "special", "essence", "people", "places", "nexus")
- rarity: string (one of "common", "rare", "legendary", "mythical")
- containerType: string (e.g., "electronic", "biological", "elemental", "primordial", "extraordinary")
- mutation: boolean`;
    const response = await fetch("/api/ai_completion", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({ prompt, data: { components } })
    });
    if (!response.ok) {
      throw new Error("Network response was not ok");
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error generating creature:", error);
    alert("An error occurred while generating the creature.");
    return null;
  }
}

// Handle the combination process.
export async function combineElements() {
  if (selectedComponents.length < 2) {
    alert("Please select at least 2 components.");
    return;
  }
  const combineBtn = document.getElementById("combine-btn");
  combineBtn.disabled = true;
  combineBtn.textContent = "Generating...";

  const componentNames = selectedComponents.map(el => el.name);
  const sortedNames = [...componentNames].sort();
  const comboKey = sortedNames.join("|");
  const hasBiological = selectedComponents.some(el => el.componentType === "biological");

  let aiResult = null;
  const predetermined = predeterminedCombos[comboKey];

  if (predetermined) {
    const predeterminedId = predetermined.name.toLowerCase().replace(/ /g, "-");
    if (globalRecipes[predeterminedId]) {
      if (Math.random() < mutationOverrideChance) {
        console.log("Already discovered; generating mutated variant via AI.");
        aiResult = await getAIResponse(componentNames, hasBiological);
      } else {
        console.log("Already discovered; using existing recipe.");
        aiResult = { ...globalRecipes[predeterminedId] };
        aiResult.mutation = false;
      }
    } else {
      if (Math.random() >= mutationOverrideChance) {
        console.log("Using predetermined combination:", comboKey);
        aiResult = { ...predetermined };
        aiResult.mutation = false;
        aiResult.id = predeterminedId;
      } else {
        console.log("Using AI generation for variation:", comboKey);
        aiResult = await getAIResponse(componentNames, hasBiological);
      }
    }
  } else {
    console.log("No predetermined combination; using AI generation:", comboKey);
    aiResult = await getAIResponse(componentNames, hasBiological);
    if (aiResult) {
      const newRecipeId = aiResult.name.toLowerCase().replace(/ /g, "-");
      aiResult.id = newRecipeId;
      predeterminedCombos[comboKey] = aiResult;
    }
  }

  if (aiResult) {
    aiResult.discovered_at = new Date().toISOString();
    const reward = getCurrencyReward(aiResult);
    playerCurrency.value += reward;
    updateCurrencyUI(playerCurrency.value);
    aiResult.price = Math.floor(selectedComponents.reduce((sum, comp) => sum + (comp.cost || 0), 0) / selectedComponents.length);
    const room = getRoom();
    aiResult.discovered_by = [{
      username: room.party.client.username,
      avatarUrl: room.party.client.avatarUrl
    }];
    aiResult.currencyValue = reward;
    showNewOutputOverlay(aiResult);
    console.log(`You earned ${reward} coins!`);
  }

  selectedComponents.splice(0, selectedComponents.length);
  updateCombinationUI();
  combineBtn.textContent = "Combine!";
  combineBtn.disabled = true;
  saveGameData();
}

/* 
  Add the discovery to the global records and, if discovered by the current player,
  add it to their available (input) pool.
  This function now checks if the discovery already exists in globalRecipes
  to prevent duplicate sending to the global catalog.
*/
export async function addDiscovery(creature) {
  if (creature._discoveryAdded) return;
  creature._discoveryAdded = true;
  
  if (!creature.id) {
    creature.id = creature.name.toLowerCase().replace(/ /g, "-");
  }
  
  const room = getRoom();
  const currentUser = room.party.client.username;
  
  if (globalRecipes[creature.id]) {
    const existingDiscovery = globalRecipes[creature.id];
    if (!Array.isArray(existingDiscovery.discovered_by)) {
      existingDiscovery.discovered_by = [existingDiscovery.discovered_by];
    }
    if (!existingDiscovery.discovered_by.some(d => d.username === currentUser)) {
      existingDiscovery.discovered_by.push({
        username: currentUser,
        avatarUrl: room.party.client.avatarUrl
      });
      try {
        await room.collection("recipe").update(existingDiscovery.id, { discovered_by: existingDiscovery.discovered_by });
      } catch (error) {
        console.error("Error updating duplicate discovery:", error);
      }
    }
    if (creature.generatedImage && creature.generatedImage !== existingDiscovery.generatedImage) {
      existingDiscovery.generatedImage = creature.generatedImage;
      try {
        await room.collection("recipe").update(existingDiscovery.id, { generatedImage: creature.generatedImage });
      } catch (error) {
        console.error("Error updating generated image for duplicate discovery:", error);
      }
    }
    return;
  }
  
  creature.discovered_by = [{
    username: room.party.client.username,
    avatarUrl: room.party.client.avatarUrl
  }];
  creature.firstTime = true;
  globalRecipes[creature.id] = creature;
  
  try {
    const existing = await room.collection("recipe").filter({ id: creature.id }).getList();
    if (!(existing && existing.length > 0)) {
      await room.collection("recipe").create({
        ...creature,
        generatedImage: creature.generatedImage || null,
        lastGeneratedAt: creature.generatedImage ? new Date().toISOString() : null,
        discovered_by: creature.discovered_by
      });
    }
  } catch (error) {
    console.error("Error saving global discovery:", error);
  }
  
  if (Array.isArray(creature.discovered_by) && creature.discovered_by.some(d => d.username === currentUser)) {
    const componentData = {
      ...creature,
      componentType: creature.category,
      cost: creature.price || 15,
      svg: creature.svg
    };
    const componentExists = (array, id) => array.some(item => item.id === id);
    switch (creature.category.toLowerCase()) {
      case "element":
        if (!componentExists(availableElements, creature.id)) {
          availableElements.push(componentData);
          resortComponents();
          renderElementsPanel();
        }
        break;
      case "biological":
        if (!componentExists(availableBiologicals, creature.id)) {
          availableBiologicals.push(componentData);
          resortComponents();
          renderBiologicalPanel();
        }
        break;
      case "energy":
        if (!componentExists(availableEnergy, creature.id)) {
          availableEnergy.push(componentData);
          resortComponents();
          renderEnergyPanel();
        }
        break;
      case "essence":
        if (!componentExists(availableEssence, creature.id)) {
          availableEssence.push(componentData);
          resortComponents();
          renderEssencePanel();
        }
        break;
      case "people":
        if (!componentExists(availablePeople, creature.id)) {
          availablePeople.push(componentData);
          resortComponents();
          renderPeoplePanel();
        }
        break;
      case "places":
        if (!componentExists(availablePlaces, creature.id)) {
          availablePlaces.push(componentData);
          resortComponents();
          renderPlacesPanel();
        }
        break;
      case "nexus":
        if (!componentExists(availableNexus, creature.id)) {
          availableNexus.push(componentData);
          resortComponents();
          renderNexusPanel();
        }
        break;
      case "mythical":
        if (!componentExists(availableMythical, creature.id)) {
          availableMythical.push(componentData);
          resortComponents();
          renderMythicalPanel();
        }
        break;
      default:
        if (!componentExists(availableSpecials, creature.id)) {
          availableSpecials.push(componentData);
          resortComponents();
          renderSpecialsPanel();
        }
        break;
    }
    
    if (!ownedRecipes.some(recipe => recipe.id === creature.id)) {
      ownedRecipes.push(creature);
    }
  }
  
  saveGameData();
}

// Handle incoming discovery events from other players.
export function handleGlobalDiscovery(eventData) {
  if (eventData && eventData.creature) {
    const creature = eventData.creature;
    if (!globalRecipes[creature.id]) {
      globalRecipes[creature.id] = creature;
      displayCreature(creature);
      saveGameData();
    } else if (creature.generatedImage && creature.generatedImage !== globalRecipes[creature.id].generatedImage) {
      globalRecipes[creature.id].generatedImage = creature.generatedImage;
      displayCreature(creature);
    }
  }
}

// Buy a recipe from the store.
export function buyRecipe(recipeId, effectivePrice) {
  const recipe = globalRecipes[recipeId];
  if (recipe) {
    const taxAmount = calculateTax(effectivePrice);
    const totalCost = effectivePrice + taxAmount;
    
    if (playerCurrency.value >= totalCost) {
      playerCurrency.value -= totalCost;
      awardDiscovererCurrency(recipe, effectivePrice);
      updateCurrencyUI(playerCurrency.value);
      const component = { ...recipe, componentType: recipe.category };
      switch (recipe.category.toLowerCase()) {
        case "element":
          availableElements.push(component);
          renderElementsPanel();
          break;
        case "biological":
          availableBiologicals.push(component);
          renderBiologicalPanel();
          break;
        case "energy":
          availableEnergy.push(component);
          renderEnergyPanel();
          break;
        case "essence":
          availableEssence.push(component);
          renderEssencePanel();
          break;
        case "people":
          availablePeople.push(component);
          renderPeoplePanel();
          break;
        case "places":
          availablePlaces.push(component);
          renderPlacesPanel();
          break;
        case "nexus":
          availableNexus.push(component);
          renderNexusPanel();
          break;
        case "mythical":
          availableMythical.push(component);
          break;
        default:
          availableSpecials.push(component);
          renderSpecialsPanel();
          break;
      }
      
      if (!ownedRecipes.some(r => r.id === recipe.id)) {
        ownedRecipes.push(recipe);
      }
      
      resortComponents();
      renderStore();
      
      alert(`Purchase complete!\nTotal cost: ${totalCost} coins (including ${taxAmount} tax)\nThe original discoverer will receive a reward!`);
      
      saveGameData();
    } else {
      alert(`Not enough currency! Total cost is ${totalCost} coins (including ${taxAmount} tax)`);
    }
  }
}

// Handle discoverer rewards.
export function handleDiscovererReward(eventData) {
  if (eventData && eventData.recipientUsername) {
    const room = getRoom();
    if (room && room.party.client.username === eventData.recipientUsername) {
      playerCurrency.value += eventData.amount;
      updateCurrencyUI(playerCurrency.value);
      alert(`You received ${eventData.amount} coins as a reward for someone purchasing your recipe: ${eventData.recipeName}!`);
      saveGameData();
    }
  }
}

// Updated generateOutputImage function to robustly handle API responses.
export async function generateOutputImage(creature) {
  try {
    const prompt = `Generate a high quality realistic image for:
Name: ${creature.name}
Description: ${creature.description}
Category: ${creature.category}
Rarity: ${creature.rarity}

Additional context: The image should be realistic, detailed, and representative of the creature's described properties.

interface Response {
  imageUrl: string;
}

{
  "imageUrl": "https://images.websim.ai/v1/generated/123456789"
}`;
    const response = await fetch("/api/ai_completion", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({ 
        prompt,
        data: {
          name: creature.name,
          description: creature.description,
          category: creature.category,
          rarity: creature.rarity
        }
      })
    });
    if (!response.ok) {
      throw new Error(`Image generation failed with status: ${response.status}`);
    }
    const result = await response.json();
    const imageUrl = result.imageUrl || (result.data && result.data.imageUrl);
    if (!imageUrl) {
      throw new Error("Invalid image generation response");
    }
    return imageUrl;
  } catch (error) {
    console.error("Image generation error:", error);
    return null;
  }
}

// Handle image generation caching and saving into the multiplayer database.
// This function has been updated to remove the manual save button and auto save the generated image.
export async function handleUseGeneratedImage(creature) {
  const outputContainer = document.getElementById("output-image-container");
  if (!outputContainer) return;
  outputContainer.innerHTML = "<p>Generating image...</p>";
  
  try {
    if (creature.generatedImage) {
      await showGeneratedImage(outputContainer, creature, creature.generatedImage);
      return;
    }
    const imageUrl = await generateOutputImage(creature);
    if (!imageUrl) {
      throw new Error("Failed to generate image");
    }
    creature.generatedImage = imageUrl;
    const room = getRoom();
    if (room) {
      try {
        const existing = await room.collection("recipe").filter({ id: creature.id }).getList();
        if (existing && existing.length > 0) {
          await room.collection("recipe").update(existing[0].id, { generatedImage: imageUrl });
        }
      } catch (error) {
        console.error("Error updating recipe with image URL:", error);
      }
    }
    await showGeneratedImage(outputContainer, creature, imageUrl);
    saveGameData();
  } catch (error) {
    console.error("Error handling generated image:", error);
    outputContainer.innerHTML = `
      <div style="text-align: center;">
        ${creature.svg}
        <p style="color: red; margin-top: 10px;">Image generation failed. Please try again.</p>
      </div>
    `;
  }
}

// Async helper function to display the generated image, auto-save the discovery, and allow regeneration.
async function showGeneratedImage(container, creature, imageUrl) {
  const uniqueId = `gen-img-${Date.now()}`;
  container.innerHTML = `
    <div style="text-align: center;">
      <img id="${uniqueId}" src="${imageUrl}" alt="${creature.name}" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
      <div style="margin-top: 1rem;">
        <button id="regenerate-btn" class="action-btn warning">Regenerate Image</button>
      </div>
    </div>
  `;
  
  const regenBtn = container.querySelector("#regenerate-btn");
  if (regenBtn) {
    regenBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      container.innerHTML = "<p>Regenerating image...</p>";
      const newImageUrl = await generateOutputImage(creature);
      if (newImageUrl) {
        await showGeneratedImage(container, creature, newImageUrl);
      } else {
        container.innerHTML = creature.svg;
        alert("Failed to generate new image.");
      }
    });
  }
  
  // Auto-save logic: ensure this discovery is saved only once.
  if (!creature._discoveryAutoSaved) {
    creature._discoveryAutoSaved = true;
    try {
      await handleSavePreviewImage(creature, imageUrl);
      await addDiscovery(creature);
      renderStore();
      renderGlobalCatalog();
    } catch (error) {
      console.error("Auto-save discovery error:", error);
    }
  }
}

// Update function to save the generated preview image globally into the database.
export async function handleSavePreviewImage(creature, newImageUrl) {
  try {
    let websimUrl = newImageUrl;
    if (!newImageUrl.includes('websim.ai')) {
      const response = await fetch(newImageUrl);
      const blob = await response.blob();
      websimUrl = await websim.upload(blob);
    }
    creature.generatedImage = websimUrl;
    if (globalRecipes[creature.id]) {
      globalRecipes[creature.id].generatedImage = websimUrl;
      globalRecipes[creature.id].lastGeneratedAt = new Date().toISOString();
    }
    const room = getRoom();
    if (room) {
      try {
        const existing = await room.collection("recipe").filter({ id: creature.id }).getList();
        if (existing && existing.length > 0) {
          await room.collection("recipe").update(existing[0].id, {
            ...creature,
            generatedImage: websimUrl,
            lastGeneratedAt: new Date().toISOString()
          });
        } else {
          await room.collection("recipe").create({
            ...creature,
            generatedImage: websimUrl,
            lastGeneratedAt: new Date().toISOString()
          });
        }
      } catch (error) {
        console.error("Error updating recipe with image URL:", error);
        throw error;
      }
    }
    saveGameData();
    renderGlobalCatalog();
  } catch (error) {
    console.error("Error saving preview image:", error);
    throw error;
  }
}

// Function to handle SVG version selection.
export async function handleSvgVersion(creature) {
  await addDiscovery(creature);
  renderStore();
  renderGlobalCatalog();
}

// Expose functions globally for use by event listeners.
window.addToCombination = addToCombination;
window.removeFromCombination = removeFromCombination;
window.combineElements = combineElements;
window.buyRecipe = buyRecipe;
window.handleUseGeneratedImage = handleUseGeneratedImage;
window.handleSvgVersion = handleSvgVersion;