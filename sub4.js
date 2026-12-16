script.js

// COMMUNITY ASSET AND YOUTH MAPPING
// Resource Map Markers and Filters

const DEFAULT = {
  lat: 12.9716,
  lng: 77.5946,
  radiusKm: 9
};

const MIN_RADIUS = 8;
const MAX_RADIUS = 10;

let state = { ...DEFAULT };
let map = null;
let centreMarker = null;
let circle = null;
let resourceMarkers = null;
let selectedResourceId = null;
let tileErrors = 0;

// RESOURCE TYPES
const RESOURCE_TYPES = [
  "Education",
  "Healthcare",
  "Skill Development",
  "Sports",
  "Community Centre",
  "Library",
  "Youth Support",
  "Other"
];

// SIMULATED RESOURCES
let resources = [
  {
    id: 1,
    name: "Sample Learning Centre",
    type: "Education",
    address: "Sample Area 1",
    contact: "Sample Person 1",
    phone: "0000000001",
    email: "sample1@example.com",
    lat: 12.9760,
    lng: 77.5990,
    description: "Simulated educational support and learning activities."
  },
  {
    id: 2,
    name: "Sample Health Centre",
    type: "Healthcare",
    address: "Sample Area 2",
    contact: "Sample Person 2",
    phone: "0000000002",
    email: "sample2@example.com",
    lat: 12.9650,
    lng: 77.5880,
    description: "Simulated community health awareness resource."
  },
  {
    id: 3,
    name: "Sample Skill Centre",
    type: "Skill Development",
    address: "Sample Area 3",
    contact: "Sample Person 3",
    phone: "0000000003",
    email: "sample3@example.com",
    lat: 12.9820,
    lng: 77.5820,
    description: "Simulated skill development and training."
  },
  {
    id: 4,
    name: "Sample Sports Centre",
    type: "Sports",
    address: "Sample Area 4",
    contact: "Sample Person 4",
    phone: "0000000004",
    email: "sample4@example.com",
    lat: 12.9600,
    lng: 77.6020,
    description: "Simulated sports and recreational activities."
  },
  {
    id: 5,
    name: "Sample Community Library",
    type: "Library",
    address: "Sample Area 5",
    contact: "Sample Person 5",
    phone: "0000000005",
    email: "sample5@example.com",
    lat: 12.9740,
    lng: 77.5750,
    description: "Simulated reading and learning resource."
  },
  {
    id: 6,
    name: "Sample Community Centre",
    type: "Community Centre",
    address: "Sample Area 6",
    contact: "Sample Person 6",
    phone: "0000000006",
    email: "sample6@example.com",
    lat: 12.9860,
    lng: 77.6060,
    description: "Simulated community meetings and activities."
  },
  {
    id: 7,
    name: "Sample Youth Support Desk",
    type: "Youth Support",
    address: "Sample Area 7",
    contact: "Sample Person 7",
    phone: "0000000007",
    email: "sample7@example.com",
    lat: 12.9530,
    lng: 77.5790,
    description: "Simulated youth guidance and support."
  },
  {
    id: 8,
    name: "Sample Community Resource Point",
    type: "Other",
    address: "Sample Area 8",
    contact: "Sample Person 8",
    phone: "0000000008",
    email: "sample8@example.com",
    lat: 12.9890,
    lng: 77.5700,
    description: "Simulated general community resource."
  }
];

// GET HTML ELEMENTS
const $ = id => document.getElementById(id);

const latInput = $("lat");
const lngInput = $("lng");
const radiusInput = $("radius");
const radiusValue = $("radiusValue");

const message = $("message");
const mapElement = $("map");
const mapFallback = $("mapFallback");
const mapNote = $("mapNote");

const centreForm = $("centreForm");
const resetButton = $("resetButton");

const resourceForm = $("resourceForm");
const resourceList = $("resourceList");
const resourceCount = $("resourceCount");
const resourceType = $("resourceType");
const resourceMessage = $("resourceMessage");

const mapTypeFilter = $("mapTypeFilter");
const clearMapFilter = $("clearMapFilter");
const visibleResourceCount = $("visibleResourceCount");

// RESOURCE COLOURS
const TYPE_COLORS = {
  "Education": "#2563eb",
  "Healthcare": "#dc2626",
  "Skill Development": "#7c3aed",
  "Sports": "#ea580c",
  "Community Centre": "#0f766e",
  "Library": "#a16207",
  "Youth Support": "#be185d",
  "Other": "#475569"
};

// SHOW MESSAGES
function showMessage(element, text, success = false) {
  element.textContent = text;
  element.classList.toggle("success", success);
}

// VALIDATE COORDINATES
function validCoordinates(lat, lng) {
  return Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 && lat <= 90 &&
    lng >= -180 && lng <= 180;
}

// FILTER RESOURCES
function getFilteredResources() {
  const selectedType = mapTypeFilter.value;

  if (selectedType === "all") {
    return resources;
  }

  return resources.filter(
    resource => resource.type === selectedType
  );
}

// LOAD RESOURCE TYPES
function loadResourceTypes() {
  resourceType.innerHTML =
    '<option value="">Select Resource Type</option>';

  mapTypeFilter.innerHTML =
    '<option value="all">All resource types</option>';

  RESOURCE_TYPES.forEach(type => {
    const option = document.createElement("option");

    option.value = type;
    option.textContent = type;

    resourceType.appendChild(option);

    const filterOption = document.createElement("option");

    filterOption.value = type;
    filterOption.textContent = type;

    mapTypeFilter.appendChild(filterOption);
  });
}

// UPDATE CENTRE CONTROLS
function renderControls() {
  latInput.value = state.lat.toFixed(4);
  lngInput.value = state.lng.toFixed(4);

  radiusInput.value = state.radiusKm;
  radiusValue.textContent = state.radiusKm + " km";
}

// UPDATE CENTRE
function setCentre(lat, lng) {
  if (!validCoordinates(lat, lng)) {
    showMessage(
      message,
      "Please enter valid latitude and longitude."
    );
    return false;
  }

  state.lat = lat;
  state.lng = lng;

  renderControls();
  renderMap();
  renderFallbackMap();

  showMessage(
    message,
    "Sample centre updated successfully.",
    true
  );

  return true;
}

// UPDATE RADIUS
function setRadius(value) {
  const radius = Number(value);

  if (
    !Number.isFinite(radius) ||
    radius < MIN_RADIUS ||
    radius > MAX_RADIUS
  ) {
    showMessage(
      message,
      "Radius must be between 8 and 10 km."
    );
    return;
  }

  state.radiusKm = radius;

  radiusValue.textContent = radius + " km";

  renderMap();
  renderFallbackMap();
}

// CREATE RESOURCE DETAILS
function createPopup(resource) {
  const container = document.createElement("div");

  const title = document.createElement("h3");
  title.textContent = resource.name;

  container.appendChild(title);

  const fields = [
    ["Type", resource.type],
    ["Address", resource.address],
    ["Contact", resource.contact],
    ["Phone", resource.phone],
    ["Email", resource.email],
    ["Description", resource.description],
    ["Latitude", resource.lat],
    ["Longitude", resource.lng]
  ];

  fields.forEach(([label, value]) => {
    const paragraph = document.createElement("p");

    const strong = document.createElement("strong");
    strong.textContent = label + ": ";

    paragraph.appendChild(strong);
    paragraph.appendChild(
      document.createTextNode(String(value))
    );

    container.appendChild(paragraph);
  });

  return container;
}

// SELECT RESOURCE
function selectResource(resource) {
  selectedResourceId = resource.id;

  renderResources();
  renderResourceMarkers();

  if (map && resourceMarkers) {
    const marker = resourceMarkers
      .getLayers()
      .find(layer => layer.options.resourceId === resource.id);

    if (marker) {
      map.setView(
        [resource.lat, resource.lng],
        Math.max(map.getZoom(), 15)
      );

      marker.openPopup();
    }
  } else {
    renderFallbackMap();

    const details = $("fallbackDetails");

    if (details) {
      details.replaceChildren(createPopup(resource));
    }
  }
}

// DISPLAY RESOURCE MARKERS
function renderResourceMarkers() {
  if (!map || !resourceMarkers) return;

  resourceMarkers.clearLayers();

  getFilteredResources().forEach(resource => {
    const selected = resource.id === selectedResourceId;

    const marker = L.circleMarker(
      [resource.lat, resource.lng],
      {
        radius: selected ? 11 : 8,
        color: selected ? "#111827" : "#ffffff",
        weight: selected ? 4 : 2,
        fillColor: TYPE_COLORS[resource.type] || TYPE_COLORS.Other,
        fillOpacity: 1,
        resourceId: resource.id
      }
    );

    marker.bindTooltip(resource.name, {
      direction: "top",
      offset: [0, -8]
    });

    marker.bindPopup(createPopup(resource), {
      maxWidth: 280
    });

    marker.on("click", () => {
      selectedResourceId = resource.id;

      renderResources();
      renderResourceMarkers();
    });

    marker.addTo(resourceMarkers);
  });

  updateVisibleCount();
}

// UPDATE FILTER COUNT
function updateVisibleCount() {
  const shown = getFilteredResources().length;

  visibleResourceCount.textContent =
    `${shown} of ${resources.length} resources shown`;
}

// DISPLAY RESOURCE CARDS
function renderResources() {
  resourceList.innerHTML = "";

  const visible = getFilteredResources();

  resourceCount.textContent =
    `${visible.length} / ${resources.length} Resources`;

  if (visible.length === 0) {
    const empty = document.createElement("div");

    empty.className = "empty-message";

    empty.textContent =
      "No resources match this filter. Clear the filter to see all resources.";

    resourceList.appendChild(empty);
    return;
  }

  visible.forEach(resource => {
    const card = document.createElement("article");

    card.className = "resource-card";

    if (resource.id === selectedResourceId) {
      card.classList.add("selected-resource");
    }

    const title = document.createElement("h3");
    title.textContent = resource.name;

    const type = document.createElement("span");

    type.className = "resource-type";
    type.textContent = resource.type;

    type.style.borderLeft =
      `4px solid ${TYPE_COLORS[resource.type] || TYPE_COLORS.Other}`;

    card.append(title, type);

    const fields = [
      ["Address", resource.address],
      ["Contact", resource.contact],
      ["Phone", resource.phone],
      ["Email", resource.email],
      ["Description", resource.description],
      ["Latitude", resource.lat],
      ["Longitude", resource.lng]
    ];

    fields.forEach(([label, value]) => {
      const paragraph = document.createElement("p");

      const strong = document.createElement("strong");
      strong.textContent = label + ": ";

      paragraph.appendChild(strong);

      paragraph.appendChild(
        document.createTextNode(String(value))
      );

      card.appendChild(paragraph);
    });

    const viewButton = document.createElement("button");

    viewButton.className = "button secondary";
    viewButton.type = "button";
    viewButton.textContent = "View on Map";

    viewButton.addEventListener("click", () => {
      selectResource(resource);
    });

    card.appendChild(viewButton);

    resourceList.appendChild(card);
  });
}

// OFFLINE FALLBACK MAP
function renderFallbackMap() {
  if (map) return;

  if (!mapFallback) return;

  mapFallback.hidden = false;
  mapElement.hidden = true;

  mapFallback.innerHTML = "";
  mapFallback.className = "map map-fallback";

  const heading = document.createElement("p");

  heading.className = "fallback-heading";
  heading.textContent = "Offline Resource Map (Schematic View)";

  mapFallback.appendChild(heading);

  const area = document.createElement("div");

  area.className = "fallback-area";

  const ring = document.createElement("div");

  ring.className = "fallback-radius";
  ring.textContent = state.radiusKm + " km radius";

  area.appendChild(ring);

  const centre = document.createElement("button");

  centre.type = "button";
  centre.className = "fallback-centre";
  centre.textContent = "Centre";

  centre.style.left = "50%";
  centre.style.top = "50%";

  area.appendChild(centre);

  const scale = Math.max(state.radiusKm, 1);

  getFilteredResources().forEach(resource => {
    const point = document.createElement("button");

    point.type = "button";
    point.className = "fallback-resource";

    if (resource.id === selectedResourceId) {
      point.classList.add("is-selected");
    }

    point.style.backgroundColor =
      TYPE_COLORS[resource.type] || TYPE_COLORS.Other;

    const x = Math.max(
      5,
      Math.min(
        95,
        50 + ((resource.lng - state.lng) * 111 / scale) * 5
      )
    );

    const y = Math.max(
      8,
      Math.min(
        92,
        50 - ((resource.lat - state.lat) * 111 / scale) * 5
      )
    );

    point.style.left = x + "%";
    point.style.top = y + "%";

    point.title = resource.name;

    point.setAttribute(
      "aria-label",
      "View " + resource.name
    );

    point.addEventListener("click", () => {
      selectResource(resource);
    });

    area.appendChild(point);
  });

  mapFallback.appendChild(area);

  const detailBox = document.createElement("div");

  detailBox.id = "fallbackDetails";
  detailBox.className = "fallback-details";

  const selected = resources.find(
    item => item.id === selectedResourceId
  );

  if (selected) {
    detailBox.appendChild(createPopup(selected));
  } else {
    detailBox.textContent =
      "Select a coloured resource marker to view its details.";
  }

  mapFallback.appendChild(detailBox);

  mapNote.textContent =
    "Offline schematic: positions are approximate. All resources are simulated.";
}

// APPLY RESOURCE FILTER
function applyResourceFilter() {
  selectedResourceId = null;

  renderResourceMarkers();
  renderResources();

  if (!map) {
    renderFallbackMap();
  }
}

// CLEAR FILTER
clearMapFilter.addEventListener("click", () => {
  mapTypeFilter.value = "all";

  applyResourceFilter();

  mapNote.textContent =
    "All simulated resources are visible.";
});

// FILTER CHANGE
mapTypeFilter.addEventListener("change", () => {
  applyResourceFilter();
});

// ADD NEW RESOURCE
resourceForm.addEventListener("submit", event => {
  event.preventDefault();

  const name = $("resourceName").value.trim();
  const type = resourceType.value;
  const address = $("resourceArea").value.trim();
  const contact = $("contactName").value.trim();
  const phone = $("resourcePhone").value.trim();
  const email = $("resourceEmail").value.trim();

  const lat = Number($("resourceLat").value);
  const lng = Number($("resourceLng").value);

  const description =
    $("resourceDescription").value.trim();

  if (!resourceForm.reportValidity()) return;

  if (!validCoordinates(lat, lng)) {
    showMessage(
      resourceMessage,
      "Enter valid latitude and longitude."
    );
    return;
  }

  if (!RESOURCE_TYPES.includes(type)) {
    showMessage(
      resourceMessage,
      "Please select a valid resource type."
    );
    return;
  }

  const newResource = {
    id: Date.now(),
    name,
    type,
    address,
    contact,
    phone,
    email,
    lat,
    lng,
    description
  };

  resources.push(newResource);

  // Automatically show the newly added resource.
  mapTypeFilter.value = type;

  selectedResourceId = newResource.id;

  renderResources();
  renderResourceMarkers();
  renderFallbackMap();

  resourceForm.reset();

  showMessage(
    resourceMessage,
    "Resource added successfully!",
    true
  );
});

// CENTRE FORM
centreForm.addEventListener("submit", event => {
  event.preventDefault();

  const lat = Number(latInput.value);
  const lng = Number(lngInput.value);

  setCentre(lat, lng);
});

// RADIUS CONTROL
radiusInput.addEventListener("input", () => {
  setRadius(radiusInput.value);
});

// RESET CENTRE
resetButton.addEventListener("click", () => {
  state = { ...DEFAULT };

  renderControls();
  renderMap();
  renderFallbackMap();

  showMessage(
    message,
    "Default centre and radius restored.",
    true
  );
});

// INITIALIZE MAP
function initMap() {
  if (!window.L || !L.map) {
    renderFallbackMap();
    return;
  }

  try {
    map = L.map("map").setView(
      [state.lat, state.lng],
      13
    );

    const tileLayer = L.tileLayer(
      "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        attribution: "&copy; OpenStreetMap contributors"
      }
    ).addTo(map);

    tileLayer.on("tileerror", () => {
      tileErrors++;

      if (tileErrors > 2 && map) {
        map.remove();

        map = null;
        centreMarker = null;
        circle = null;
        resourceMarkers = null;

        renderFallbackMap();
      }
    });

    centreMarker = L.marker(
      [state.lat, state.lng],
      { draggable: true }
    )
      .bindTooltip("Sample Centre (Simulated)")
      .addTo(map);

    circle = L.circle(
      [state.lat, state.lng],
      {
        radius: state.radiusKm * 1000,
        color: "#3157a4",
        weight: 2,
        fillColor: "#5d83cc",
        fillOpacity: 0.12
      }
    ).addTo(map);

    resourceMarkers = L.layerGroup().addTo(map);

    map.on("click", event => {
      setCentre(
        event.latlng.lat,
        event.latlng.lng
      );
    });

    centreMarker.on("dragend", () => {
      const point = centreMarker.getLatLng();

      setCentre(point.lat, point.lng);
    });

    mapElement.hidden = false;
    mapFallback.hidden = true;

    renderMap();
    renderResourceMarkers();

    map.fitBounds(
      circle.getBounds(),
      { padding: [18, 18] }
    );

    setTimeout(() => {
      map.invalidateSize();
    }, 100);

  } catch (error) {
    console.error("Map initialization failed:", error);

    map = null;

    renderFallbackMap();
  }
}

// START APPLICATION
loadResourceTypes();
renderControls();
renderResources();
initMap();
