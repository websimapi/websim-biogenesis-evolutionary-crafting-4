// render.js - Handles UI rendering of components, discoveries, recipe store, and interactive discovery details.

import {
  availableElements,
  availableBiologicals,
  availableEnergy,
  availableSpecials,
  availableEssence,
  availablePeople,
  availablePlaces,
  availableNexus,
  availableMythical,
  selectedComponents,
  playerCurrency,
  globalRecipes,
  ownedRecipes,
  saveGameData,
  resortComponents,
  calculateTax
} from "./data.js";

/* ========================
   Existing helper functions
   ======================== */

// Returns an inline SVG string for a component based on its type and id.
export function getComponentSVG(component) {
  if (component.svg) return component.svg;
  if (component.componentType === "element") {
    switch (component.id) {
      case "hydrogen":
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="30" fill="${component.color}" />
          <circle cx="50" cy="50" r="10" fill="#fff" />
        </svg>`;
      case "oxygen":
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="30" fill="${component.color}" />
          <circle cx="50" cy="50" r="15" fill="none" stroke="#fff" stroke-width="4" />
        </svg>`;
      case "carbon":
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <rect x="25" y="25" width="50" height="50" fill="${component.color}" />
        </svg>`;
      case "nitrogen":
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <polygon points="50,10 90,50 50,90 10,50" fill="${component.color}" />
        </svg>`;
      case "silicon":
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <rect x="15" y="15" width="70" height="70" fill="${component.color}" rx="10" ry="10" />
        </svg>`;
      case "iron":
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <rect x="30" y="20" width="40" height="60" fill="${component.color}" />
        </svg>`;
      case "magnesium":
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <polygon points="50,15 85,85 15,85" fill="${component.color}" />
        </svg>`;
      case "calcium":
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <polygon points="50,10 90,40 75,85 25,85 10,40" fill="${component.color}" />
        </svg>`;
      case "copper":
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="25" fill="${component.color}" />
        </svg>`;
      case "aluminum":
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="25" fill="${component.color}" stroke="#ccc" stroke-width="5"/>
        </svg>`;
      case "organic_matter":
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <path d="M50 10 Q70 30, 50 90 Q30 30, 50 10" fill="${component.color}" />
        </svg>`;
      case "carbon_dioxide":
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <circle cx="30" cy="50" r="10" fill="${component.color}" />
          <circle cx="50" cy="50" r="10" fill="${component.color}" />
          <circle cx="70" cy="50" r="10" fill="${component.color}" />
          <line x1="40" y1="50" x2="45" y2="50" stroke="#fff" stroke-width="2"/>
          <line x1="55" y1="50" x2="60" y2="50" stroke="#fff" stroke-width="2"/>
        </svg>`;
      default:
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="30" fill="${component.color}" />
        </svg>`;
    }
  } else if (component.componentType === "biological") {
    switch (component.id) {
      case "lipids":
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <path d="M50 10 Q70 30, 50 90 Q30 30, 50 10" fill="${component.color}" />
        </svg>`;
      case "proteins":
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <circle cx="50" cy="40" r="20" fill="${component.color}" />
          <circle cx="50" cy="70" r="10" fill="#fff" />
        </svg>`;
      case "carbohydrates":
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <polygon points="50,15 85,50 50,85 15,50" fill="${component.color}" />
        </svg>`;
      case "cytoplasm":
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <ellipse cx="50" cy="50" rx="30" ry="20" fill="${component.color}" />
        </svg>`;
      case "dna":
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <path d="M40 10 Q50 50, 40 90" stroke="${component.color}" stroke-width="8" fill="none" />
          <path d="M60 10 Q50 50, 60 90" stroke="${component.color}" stroke-width="8" fill="none" />
        </svg>`;
      case "microtubules":
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <line x1="30" y1="20" x2="30" y2="80" stroke="${component.color}" stroke-width="8"/>
          <line x1="50" y1="20" x2="50" y2="80" stroke="${component.color}" stroke-width="8"/>
          <line x1="70" y1="20" x2="70" y2="80" stroke="${component.color}" stroke-width="8"/>
        </svg>`;
      case "atp":
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <polygon points="50,15 85,50 50,85 15,50" fill="${component.color}" />
          <text x="50%" y="55%" text-anchor="middle" fill="#fff" font-size="20" font-family="Arial">ATP</text>
        </svg>`;
      case "enzymes":
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="25" fill="${component.color}" />
          <circle cx="50" cy="50" r="10" fill="#fff" />
        </svg>`;
      case "organelles":
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <circle cx="40" cy="40" r="10" fill="${component.color}" />
          <circle cx="60" cy="60" r="10" fill="${component.color}" />
          <circle cx="70" cy="30" r="10" fill="${component.color}" />
        </svg>`;
      default:
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="30" fill="${component.color}" />
        </svg>`;
    }
  } else if (component.componentType === "energy") {
    switch (component.id) {
      case "heat":
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <path d="M50 10 C60 30, 70 50, 50 70 C30 50, 40 30, 50 10" fill="${component.color}" />
        </svg>`;
      case "cold":
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <path d="M50 10 L60 40 L90 40 L65 60 L75 90 L50 70 L25 90 L35 60 L10 40 L40 40 Z" fill="${component.color}" />
        </svg>`;
      default:
        return `<svg class="component-svg" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="30" fill="${component.color}" />
        </svg>`;
    }
  } else if (component.componentType === "special") {
    return `<svg class="component-svg" viewBox="0 0 100 100">
      <polygon points="50,10 61,40 92,40 67,60 76,91 50,70 24,91 33,60 8,40 39,40" fill="${component.color || '#FF69B4'}" />
    </svg>`;
  } else if (component.componentType === "mythical") {
    return `<svg class="component-svg" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="28" fill="${component.color || '#DA70D6'}" stroke="#fff" stroke-width="4"/>
      <polygon points="50,15 60,40 85,40 65,55 75,80 50,65 25,80 35,55 15,40 40,40" fill="none" stroke="#fff" stroke-width="2"/>
    </svg>`;
  }
  return "";
}

// Helper function to generate consistent card content for global catalog.
export function getCreatureCardContent(creature) {
  let imageContent;
  if (creature.generatedImage) {
    imageContent = `<div class="generated-image" data-src="${creature.generatedImage}" style="background-image: url('${creature.generatedImage}'); background-size: contain; background-position: center; background-repeat: no-repeat; width: 100%; height: 100%;"></div>`;
  } else {
    imageContent = creature.svg;
  }

  let discoverersHtml = '';
  if (Array.isArray(creature.discovered_by)) {
    creature.discovered_by.forEach(discoverer => {
      discoverersHtml += `<div class="avatar" title="${discoverer.username}" style="background-image: url('https://images.websim.ai/avatar/${discoverer.username}');"></div>`;
    });
  } else if (creature.discovered_by && creature.discovered_by.username) {
    discoverersHtml = `<div class="avatar" title="${creature.discovered_by.username}" style="background-image: url('https://images.websim.ai/avatar/${creature.discovered_by.username}');"></div>`;
  } else {
    discoverersHtml = `<div class="avatar" title="unknown" style="background-image: url('https://images.websim.ai/avatar/unknown');"></div>`;
  }
  
  return `
    <div class="image-container">
      ${imageContent}
      ${creature.firstTime ? '<div class="new-tag">New!</div>' : ''}
    </div>
    <h3>${creature.name}</h3>
    <p>${creature.description}</p>
    <div class="creature-info">
      <span class="creature-rarity">${creature.rarity.toUpperCase()}</span>
      <span class="creature-currency">Value: ${creature.currencyValue || 0}</span>
      <span class="creature-container">${creature.containerType.toUpperCase()}</span>
    </div>
    <div class="recipe-author">
      <div class="avatars-container">
        ${discoverersHtml}
      </div>
      <span>Discovered by: ${
        Array.isArray(creature.discovered_by)
          ? creature.discovered_by.map(d => d.username).join(', ')
          : (creature.discovered_by && creature.discovered_by.username) || 'Unknown'
      }</span>
    </div>
  `;
}

/* ============================
   Functions to render UI panels
   ============================ */

export function renderElementsPanel() {
  const elementsList = document.getElementById("elements-list");
  elementsList.innerHTML = "";
  availableElements.forEach((component) => {
    const item = document.createElement("div");
    item.classList.add("component-item");
    item.dataset.componentId = component.id;
    item.innerHTML = getComponentSVG(component) + `<div class="component-name">${component.name}</div>`;
    item.addEventListener("click", () => {
      if (window.addToCombination) window.addToCombination(component);
    });
    elementsList.appendChild(item);
  });
}

export function renderBiologicalPanel() {
  const bioList = document.getElementById("biological-list");
  bioList.innerHTML = "";
  availableBiologicals.forEach((component) => {
    const item = document.createElement("div");
    item.classList.add("component-item");
    item.dataset.componentId = component.id;
    item.innerHTML = getComponentSVG(component) + `<div class="component-name">${component.name}</div>`;
    item.addEventListener("click", () => {
      if (window.addToCombination) window.addToCombination(component);
    });
    bioList.appendChild(item);
  });
}

export function renderEnergyPanel() {
  const energyList = document.getElementById("energy-list");
  energyList.innerHTML = "";
  availableEnergy.forEach((component) => {
    const item = document.createElement("div");
    item.classList.add("component-item");
    item.dataset.componentId = component.id;
    item.innerHTML = getComponentSVG(component) + `<div class="component-name">${component.name}</div>`;
    item.addEventListener("click", () => {
      if (window.addToCombination) window.addToCombination(component);
    });
    energyList.appendChild(item);
  });
}

export function renderMythicalPanel() {
  const mythicalList = document.getElementById("mythical-list");
  mythicalList.innerHTML = "";
  availableMythical.forEach((component) => {
    const item = document.createElement("div");
    item.classList.add("component-item");
    item.dataset.componentId = component.id;
    item.innerHTML = getComponentSVG(component) + `<div class="component-name">${component.name}</div>`;
    item.addEventListener("click", () => {
      if (window.addToCombination) window.addToCombination(component);
    });
    mythicalList.appendChild(item);
  });
}

export function renderSpecialsPanel() {
  const specialsList = document.getElementById("specials-list");
  specialsList.innerHTML = "";
  availableSpecials.forEach((component) => {
    const item = document.createElement("div");
    item.classList.add("component-item");
    item.dataset.componentId = component.id;
    item.innerHTML =
      getComponentSVG(component) + `<div class="component-name">${component.name}</div>`;
    item.addEventListener("click", () => {
      if (window.addToCombination) window.addToCombination(component);
    });
    specialsList.appendChild(item);
  });
}

export function renderEssencePanel() {
  const essenceList = document.getElementById("essence-list");
  essenceList.innerHTML = "";
  availableEssence.forEach((component) => {
    const item = document.createElement("div");
    item.classList.add("component-item");
    item.dataset.componentId = component.id;
    item.innerHTML = getComponentSVG(component) + `<div class="component-name">${component.name}</div>`;
    item.addEventListener("click", () => {
      if (window.addToCombination) window.addToCombination(component);
    });
    essenceList.appendChild(item);
  });
}

export function renderPeoplePanel() {
  const peopleList = document.getElementById("people-list");
  peopleList.innerHTML = "";
  availablePeople.forEach((component) => {
    const item = document.createElement("div");
    item.classList.add("component-item");
    item.dataset.componentId = component.id;
    item.innerHTML = getComponentSVG(component) + `<div class="component-name">${component.name}</div>`;
    item.addEventListener("click", () => {
      if (window.addToCombination) window.addToCombination(component);
    });
    peopleList.appendChild(item);
  });
}

export function renderPlacesPanel() {
  const placesList = document.getElementById("places-list");
  placesList.innerHTML = "";
  availablePlaces.forEach((component) => {
    const item = document.createElement("div");
    item.classList.add("component-item");
    item.dataset.componentId = component.id;
    item.innerHTML = getComponentSVG(component) + `<div class="component-name">${component.name}</div>`;
    item.addEventListener("click", () => {
      if (window.addToCombination) window.addToCombination(component);
    });
    placesList.appendChild(item);
  });
}

export function renderNexusPanel() {
  const nexusList = document.getElementById("nexus-list");
  nexusList.innerHTML = "";
  availableNexus.forEach((component) => {
    const item = document.createElement("div");
    item.classList.add("component-item");
    item.dataset.componentId = component.id;
    item.innerHTML = getComponentSVG(component) + `<div class="component-name">${component.name}</div>`;
    item.addEventListener("click", () => {
      if (window.addToCombination) window.addToCombination(component);
    });
    nexusList.appendChild(item);
  });
}

// Update the combination area in the UI.
export function updateCombinationUI() {
  const comboContainer = document.getElementById("combination-container");
  comboContainer.innerHTML = "";
  selectedComponents.forEach((component, index) => {
    const comboItem = document.createElement("div");
    comboItem.classList.add("combination-item");
    comboItem.dataset.index = index;
    comboItem.innerHTML = getComponentSVG(component);
    const removeBtn = document.createElement("button");
    removeBtn.classList.add("remove-btn");
    removeBtn.textContent = "×";
    removeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (window.removeFromCombination) window.removeFromCombination(index);
    });
    comboItem.appendChild(removeBtn);
    comboContainer.appendChild(comboItem);
  });
  updateCombineButtonState();
}

export function updateCombineButtonState() {
  const combineBtn = document.getElementById("combine-btn");
  combineBtn.disabled = selectedComponents.length < 2;
}

export function updateCurrencyUI(newCurrency) {
  document.getElementById("currency-counter").textContent = newCurrency;
}

// Display a generated creature on the Global Discovery Log.
export function displayCreature(creature) {
  const catalog = document.getElementById("global-catalog");
  if (!catalog) return;
  
  const existingCard = catalog.querySelector(`[data-id="${creature.id}"]`);
  if (existingCard) {
    if (creature.firstTime || (creature.generatedImage && !existingCard.querySelector(`.generated-image[data-src="${creature.generatedImage}"]`))) {
      existingCard.innerHTML = getCreatureCardContent(creature);
    }
    creature.firstTime = false;
    return;
  }
  
  const card = document.createElement("div");
  card.classList.add("result-card", `rarity-${creature.rarity}`);
  card.dataset.id = creature.id;
  card.innerHTML = getCreatureCardContent(creature);
  card.addEventListener("click", () => {
    showCreatureDetails(creature);
  });
  
  catalog.insertBefore(card, catalog.firstChild);
  creature.firstTime = false;
}

// Function to show creature details in a modal.
export function showCreatureDetails(creature) {
  const modal = document.getElementById("creature-modal");
  const modalBody = document.getElementById("modal-body");
  modalBody.innerHTML = `
    <div style="text-align:center;">
      ${creature.svg}
      ${creature.firstTime ? '<div class="new-tag" style="position: static; display: inline-block; margin-top: 5px;">New Discovery!</div>' : ''}
    </div>
    <h2>${creature.name}</h2>
    <p>${creature.description}</p>
    <p>Category: ${creature.category}</p>
    <p>Rarity: ${creature.rarity}</p>
    <p>Container: ${creature.containerType}</p>
    <p>Discovered by: ${(creature.discovered_by && creature.discovered_by.username) || 'Unknown'}</p>
    <p>Currency Value: ${creature.currencyValue || 0}</p>
  `;
  modal.style.display = "block";
}

// Show an overlay for the newly created output with options.
export function showNewOutputOverlay(creature) {
  const overlay = document.getElementById("new-output-overlay");
  const overlayContent = document.getElementById("new-output-content");
  
  overlayContent.innerHTML = `
    <div id="new-output-inner" style="text-align: center;">
      <div id="output-image-container">
        ${creature.svg}
      </div>
      <button id="use-svg-btn" style="margin: 0.5rem auto; padding: 0.5rem 1rem; background: #2ecc71; color: #fff; border: none; border-radius: 4px; cursor: pointer;">
        USE SVG VERSION
      </button>
      <h2>${creature.name}</h2>
      <p>${creature.description}</p>
      <p>Rarity: ${creature.rarity.toUpperCase()}</p>
      <p>Category: ${creature.category}</p>
      <p>Price: ${creature.price} coins</p>
    </div>
  `;
  
  const svgBtn = document.getElementById("use-svg-btn");
  
  if (svgBtn) {
    svgBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      await window.handleSvgVersion(creature);
      overlay.style.display = "none";
    });
  }
  
  // Auto-trigger image generation if not already present
  if (!creature.generatedImage) {
    window.handleUseGeneratedImage(creature);
  }
  
  const innerContent = document.getElementById("new-output-inner");
  innerContent.addEventListener("click", (e) => {
    e.stopPropagation();
  });
  
  overlay.style.display = "flex";
  overlay.onclick = () => {
    overlay.style.display = "none";
  };
}

export function renderStore() {
  const storeSection = document.getElementById("store-section");
  if (!storeSection) return;
  storeSection.innerHTML = "";
  const searchInput = document.getElementById("store-search");
  const searchTerm = searchInput ? searchInput.value.toLowerCase() : "";
  let recipes = Object.values(globalRecipes);
  if (searchTerm) {
    recipes = recipes.filter(recipe => recipe.name.toLowerCase().includes(searchTerm));
  }
  if (recipes.length === 0) {
    storeSection.innerHTML = `<p class="empty-store-message">No recipes available.</p>`;
    return;
  }
  recipes.forEach(recipe => {
    const card = document.createElement("div");
    card.classList.add("store-card");
    card.dataset.id = recipe.id;
    let imageContent = "";
    if (recipe.generatedImage) {
      imageContent = `<img src="${recipe.generatedImage}" alt="${recipe.name}" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />`;
    } else {
      imageContent = recipe.svg;
    }
    card.innerHTML = `
      <div class="image-container">
        ${imageContent}
      </div>
      <h3>${recipe.name}</h3>
      <p>Cost: ${recipe.price} coins</p>
      <button class="buy-btn" onclick="window.buyRecipe('${recipe.id}', ${recipe.price})">Buy Recipe</button>
    `;
    storeSection.appendChild(card);
  });
}

export function renderGlobalCatalog() {
  const catalog = document.getElementById("global-catalog");
  if (!catalog) return;
  catalog.innerHTML = "";
  const sortSelect = document.getElementById("catalog-sort");
  const sortBy = sortSelect ? sortSelect.value : "newest";
  let recipes = Object.values(globalRecipes);
  if (sortBy === "newest") {
    recipes.sort((a, b) => new Date(b.discovered_at) - new Date(a.discovered_at));
  } else if (sortBy === "alphabetical") {
    recipes.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortBy === "rarity") {
    const rarityOrder = { common: 1, rare: 2, legendary: 3, mythical: 4 };
    recipes.sort((a, b) => (rarityOrder[a.rarity.toLowerCase()] || 0) - (rarityOrder[b.rarity.toLowerCase()] || 0));
  } else if (sortBy === "category") {
    recipes.sort((a, b) => a.category.localeCompare(b.category));
  }
  recipes.forEach(recipe => {
    if (catalog.querySelector(`[data-id="${recipe.id}"]`)) return;
    const card = document.createElement("div");
    card.classList.add("result-card", `rarity-${recipe.rarity}`);
    card.dataset.id = recipe.id;
    card.innerHTML = getCreatureCardContent(recipe);
    card.addEventListener("click", () => {
      showCreatureDetails(recipe);
    });
    catalog.appendChild(card);
  });
}