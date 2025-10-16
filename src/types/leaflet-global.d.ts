interface LeafletLatLng {
  lat: number;
  lng: number;
}

interface LeafletLatLngBounds {
  extend(latlng: LeafletLatLng | LeafletLatLngBounds): LeafletLatLngBounds;
  pad(bufferRatio: number): LeafletLatLngBounds;
  isValid(): boolean;
}

interface LeafletMapInstance {
  setView(coords: [number, number], zoom: number): LeafletMapInstance;
  fitBounds(bounds: LeafletLatLngBounds, options?: { maxZoom?: number }): void;
  remove(): void;
}

interface LeafletLayerGroup {
  addTo(target: LeafletMapInstance): LeafletLayerGroup;
  clearLayers(): void;
}

interface LeafletMarker {
  addTo(target: LeafletLayerGroup | LeafletMapInstance): LeafletMarker;
  bindPopup(content: string): void;
  getLatLng(): LeafletLatLng;
}

type LeafletCircleMarker = LeafletMarker;

interface LeafletPolyline {
  addTo(target: LeafletLayerGroup | LeafletMapInstance): LeafletPolyline;
  getBounds(): LeafletLatLngBounds;
}

interface LeafletTileLayer {
  addTo(target: LeafletMapInstance): void;
}

interface LeafletNamespace {
  map(container: HTMLElement): LeafletMapInstance;
  tileLayer(url: string, options?: Record<string, unknown>): LeafletTileLayer;
  layerGroup(): LeafletLayerGroup;
  marker(coords: [number, number], options?: Record<string, unknown>): LeafletMarker;
  circleMarker(coords: [number, number], options?: Record<string, unknown>): LeafletCircleMarker;
  polyline(coords: Array<[number, number]>, options?: Record<string, unknown>): LeafletPolyline;
  latLngBounds(bounds?: Array<[number, number]>): LeafletLatLngBounds;
}

declare const L: LeafletNamespace;

export {};
