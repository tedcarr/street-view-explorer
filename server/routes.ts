import type { Express } from "express";
import { createServer, type Server } from "http";
import { generateLocationsSchema } from "@shared/schema";

// Global cities and regions with their bounding boxes
const GLOBAL_REGIONS = {
  // BC Lower Mainland
  vancouver: { minLat: 49.1, maxLat: 49.4, minLng: -123.3, maxLng: -123.0, name: "Vancouver, BC" },
  burnaby: { minLat: 49.2, maxLat: 49.3, minLng: -123.0, maxLng: -122.9, name: "Burnaby, BC" },
  surrey: { minLat: 49.0, maxLat: 49.2, minLng: -122.9, maxLng: -122.7, name: "Surrey, BC" },
  whiterock: { minLat: 49.01, maxLat: 49.04, minLng: -122.82, maxLng: -122.78, name: "White Rock, BC" },
  coquitlam: { minLat: 49.23, maxLat: 49.31, minLng: -122.90, maxLng: -122.75, name: "Coquitlam, BC" },
  portmoody: { minLat: 49.26, maxLat: 49.30, minLng: -122.88, maxLng: -122.80, name: "Port Moody, BC" },
  richmond: { minLat: 49.1, maxLat: 49.2, minLng: -123.2, maxLng: -123.0, name: "Richmond, BC" },
  newwestminster: { minLat: 49.1, maxLat: 49.2, minLng: -122.9, maxLng: -122.8, name: "New Westminster, BC" },
  delta: { minLat: 49.0, maxLat: 49.1, minLng: -123.1, maxLng: -122.9, name: "Delta, BC" },
  northvancouver: { minLat: 49.3, maxLat: 49.4, minLng: -123.1, maxLng: -122.9, name: "North Vancouver, BC" },
  westvancouver: { minLat: 49.3, maxLat: 49.4, minLng: -123.3, maxLng: -123.1, name: "West Vancouver, BC" },
  portcoquitlam: { minLat: 49.25, maxLat: 49.29, minLng: -122.78, maxLng: -122.73, name: "Port Coquitlam, BC" },
  pittmeadows: { minLat: 49.2, maxLat: 49.3, minLng: -122.7, maxLng: -122.6, name: "Pitt Meadows, BC" },
  mapleridge: { minLat: 49.2, maxLat: 49.3, minLng: -122.7, maxLng: -122.5, name: "Maple Ridge, BC" },
  abbotsford: { minLat: 49.0, maxLat: 49.1, minLng: -122.4, maxLng: -122.2, name: "Abbotsford, BC" },
  langley: { minLat: 49.0, maxLat: 49.2, minLng: -122.7, maxLng: -122.5, name: "Langley, BC" },
  chilliwack: { minLat: 49.1, maxLat: 49.2, minLng: -121.96, maxLng: -121.9, name: "Chilliwack, BC" },
  missioncity: { minLat: 49.1, maxLat: 49.2, minLng: -122.4, maxLng: -122.3, name: "Mission, BC" },

  // Other BC Cities
  victoria: { minLat: 46.2, maxLat: 46.24, minLng: -63.5, maxLng: -63.45, name: "Victoria, PE" },
  nanaimo: { minLat: 49.1, maxLat: 49.3, minLng: -124.0, maxLng: -123.9, name: "Nanaimo, BC" },
  kamloops: { minLat: 50.6, maxLat: 50.7, minLng: -120.4, maxLng: -120.3, name: "Kamloops, BC" },
  kelowna: { minLat: 49.8, maxLat: 49.9, minLng: -119.5, maxLng: -119.4, name: "Kelowna, BC" },
  penticton: { minLat: 49.4, maxLat: 49.5, minLng: -119.6, maxLng: -119.5, name: "Penticton, BC" },
  vernon: { minLat: 50.2, maxLat: 50.3, minLng: -119.3, maxLng: -119.2, name: "Vernon, BC" },
  princegeorge: { minLat: 53.8, maxLat: 54.0, minLng: -122.9, maxLng: -122.6, name: "Prince George, BC" },
  courtenay: { minLat: 49.6, maxLat: 49.7, minLng: -125.0, maxLng: -124.9, name: "Courtenay, BC" },
  campbellriver: { minLat: 50.0, maxLat: 50.1, minLng: -125.3, maxLng: -125.2, name: "Campbell River, BC" },
  terrace: { minLat: 54.5, maxLat: 54.6, minLng: -128.7, maxLng: -128.5, name: "Terrace, BC" },
  fortstjohn: { minLat: 56.2, maxLat: 56.3, minLng: -120.9, maxLng: -120.8, name: "Fort St. John, BC" },
  cranbrook: { minLat: 49.4, maxLat: 49.6, minLng: -115.8, maxLng: -115.7, name: "Cranbrook, BC" },
  nelson: { minLat: 49.4, maxLat: 49.5, minLng: -117.3, maxLng: -117.2, name: "Nelson, BC" },
  squamish: { minLat: 49.7, maxLat: 49.8, minLng: -123.2, maxLng: -123.1, name: "Squamish, BC" },
  whistler: { minLat: 50.1, maxLat: 50.2, minLng: -122.97, maxLng: -122.9, name: "Whistler, BC" },
  parksville: { minLat: 49.3, maxLat: 49.4, minLng: -124.4, maxLng: -124.3, name: "Parksville, BC" },

  // BC Small Towns
  revelstoke: { minLat: 50.95, maxLat: 51.05, minLng: -118.25, maxLng: -118.15, name: "Revelstoke, BC" },
  fernie: { minLat: 49.45, maxLat: 49.55, minLng: -115.1, maxLng: -115.0, name: "Fernie, BC" },
  golden: { minLat: 51.25, maxLat: 51.35, minLng: -116.98, maxLng: -116.9, name: "Golden, BC" },
  invermere: { minLat: 50.48, maxLat: 50.55, minLng: -116.08, maxLng: -116.0, name: "Invermere, BC" },
  kimberley: { minLat: 49.65, maxLat: 49.72, minLng: -116.0, maxLng: -115.9, name: "Kimberley, BC" },
  castlegar: { minLat: 49.3, maxLat: 49.38, minLng: -117.7, maxLng: -117.6, name: "Castlegar, BC" },
  trail: { minLat: 49.08, maxLat: 49.15, minLng: -117.75, maxLng: -117.65, name: "Trail, BC" },
  rossland: { minLat: 49.07, maxLat: 49.12, minLng: -117.82, maxLng: -117.75, name: "Rossland, BC" },
  merritt: { minLat: 50.1, maxLat: 50.18, minLng: -120.82, maxLng: -120.75, name: "Merritt, BC" },
  hope: { minLat: 49.35, maxLat: 49.42, minLng: -121.48, maxLng: -121.4, name: "Hope, BC" },
  ladysmith: { minLat: 48.98, maxLat: 49.02, minLng: -123.85, maxLng: -123.78, name: "Ladysmith, BC" },
  portalberni: { minLat: 49.22, maxLat: 49.28, minLng: -124.85, maxLng: -124.75, name: "Port Alberni, BC" },
  powell: { minLat: 49.82, maxLat: 49.88, minLng: -124.58, maxLng: -124.5, name: "Powell River, BC" },
  gibsons: { minLat: 49.38, maxLat: 49.42, minLng: -123.52, maxLng: -123.48, name: "Gibsons, BC" },
  sechelt: { minLat: 49.45, maxLat: 49.5, minLng: -123.78, maxLng: -123.72, name: "Sechelt, BC" },
  princeton: { minLat: 49.45, maxLat: 49.5, minLng: -120.52, maxLng: -120.48, name: "Princeton, BC" },
  lillooet: { minLat: 50.68, maxLat: 50.72, minLng: -121.95, maxLng: -121.9, name: "Lillooet, BC" },
  smithers: { minLat: 54.37, maxLat: 54.42, minLng: -127.2, maxLng: -127.12, name: "Smithers, BC" },
  kitimat: { minLat: 54.02, maxLat: 54.08, minLng: -128.68, maxLng: -128.62, name: "Kitimat, BC" },
  princerupert: { minLat: 54.3, maxLat: 54.35, minLng: -130.35, maxLng: -130.3, name: "Prince Rupert, BC" },

  // BC Additional Small Towns (150+)
  agassiz: { minLat: 49.22, maxLat: 49.26, minLng: -121.78, maxLng: -121.73, name: "Agassiz, BC" },
  armstrong: { minLat: 50.44, maxLat: 50.48, minLng: -119.22, maxLng: -119.17, name: "Armstrong, BC" },
  ashcroft: { minLat: 50.72, maxLat: 50.76, minLng: -121.3, maxLng: -121.25, name: "Ashcroft, BC" },
  barriere: { minLat: 51.17, maxLat: 51.21, minLng: -120.15, maxLng: -120.1, name: "Barriere, BC" },
  boston: { minLat: 42.2, maxLat: 42.4, minLng: -71.2, maxLng: -71.0, name: "Boston, MA" },
  cache: { minLat: 52.77, maxLat: 52.81, minLng: -121.35, maxLng: -121.3, name: "Cache Creek, BC" },
  chase: { minLat: 50.8, maxLat: 50.84, minLng: -119.72, maxLng: -119.67, name: "Chase, BC" },
  chemainus: { minLat: 48.92, maxLat: 48.96, minLng: -123.72, maxLng: -123.68, name: "Chemainus, BC" },
  clearwater: { minLat: 51.64, maxLat: 51.68, minLng: -120.05, maxLng: -120.0, name: "Clearwater, BC" },
  clinton: { minLat: 43.6, maxLat: 43.64, minLng: -81.55, maxLng: -81.5, name: "Clinton, ON" },
  comox: { minLat: 49.66, maxLat: 49.7, minLng: -124.95, maxLng: -124.9, name: "Comox, BC" },
  cumberland: { minLat: 49.6, maxLat: 49.64, minLng: -125.05, maxLng: -125.0, name: "Cumberland, BC" },
  dawsoncreek: { minLat: 55.75, maxLat: 55.79, minLng: -120.25, maxLng: -120.2, name: "Dawson Creek, BC" },
  duncancity: { minLat: 48.77, maxLat: 48.81, minLng: -123.72, maxLng: -123.68, name: "Duncan, BC" },
  elkford: { minLat: 50.02, maxLat: 50.06, minLng: -114.95, maxLng: -114.9, name: "Elkford, BC" },
  enderby: { minLat: 50.55, maxLat: 50.59, minLng: -119.15, maxLng: -119.1, name: "Enderby, BC" },
  esquimalt: { minLat: 48.42, maxLat: 48.46, minLng: -123.42, maxLng: -123.38, name: "Esquimalt, BC" },
  fortbc: { minLat: 58.8, maxLat: 58.84, minLng: -122.72, maxLng: -122.68, name: "Fort Nelson, BC" },
  fruitvale: { minLat: 49.1, maxLat: 49.14, minLng: -117.58, maxLng: -117.53, name: "Fruitvale, BC" },
  granum: { minLat: 49.82, maxLat: 49.86, minLng: -113.58, maxLng: -113.53, name: "Granisle, BC" },
  grandforksbc: { minLat: 49.02, maxLat: 49.06, minLng: -118.47, maxLng: -118.42, name: "Grand Forks, BC" },
  greenwood: { minLat: 44.97, maxLat: 45.01, minLng: -64.95, maxLng: -64.9, name: "Greenwood, NS" },
  harrisonhotsprings: { minLat: 49.28, maxLat: 49.32, minLng: -121.8, maxLng: -121.75, name: "Harrison Hot Springs, BC" },
  houston: { minLat: 29.5, maxLat: 30.1, minLng: -95.8, maxLng: -95.0, name: "Houston, TX" },
  hundredmile: { minLat: 51.63, maxLat: 51.67, minLng: -121.32, maxLng: -121.27, name: "100 Mile House, BC" },
  invermerebc: { minLat: 50.5, maxLat: 50.54, minLng: -116.05, maxLng: -116.0, name: "Invermere, BC" },
  kaleden: { minLat: 49.38, maxLat: 49.42, minLng: -119.6, maxLng: -119.55, name: "Kaleden, BC" },
  kaslo: { minLat: 49.9, maxLat: 49.94, minLng: -116.92, maxLng: -116.88, name: "Kaslo, BC" },
  keremeos: { minLat: 49.2, maxLat: 49.24, minLng: -119.85, maxLng: -119.8, name: "Keremeos, BC" },
  lakecowichan: { minLat: 48.82, maxLat: 48.86, minLng: -124.07, maxLng: -124.02, name: "Lake Cowichan, BC" },
  lantzville: { minLat: 49.25, maxLat: 49.29, minLng: -124.07, maxLng: -124.02, name: "Lantzville, BC" },
  logan: { minLat: 49.18, maxLat: 49.22, minLng: -121.98, maxLng: -121.93, name: "Logan Lake, BC" },
  lumby: { minLat: 50.23, maxLat: 50.27, minLng: -118.98, maxLng: -118.93, name: "Lumby, BC" },
  lytton: { minLat: 50.22, maxLat: 50.26, minLng: -121.6, maxLng: -121.55, name: "Lytton, BC" },
  mackenzie: { minLat: 55.32, maxLat: 55.36, minLng: -123.13, maxLng: -123.08, name: "Mackenzie, BC" },
  masset: { minLat: 54.0, maxLat: 54.04, minLng: -132.17, maxLng: -132.12, name: "Masset, BC" },
  mcbride: { minLat: 53.28, maxLat: 53.32, minLng: -120.18, maxLng: -120.13, name: "McBride, BC" },
  merrittown: { minLat: 50.1, maxLat: 50.14, minLng: -120.82, maxLng: -120.77, name: "Merritt, BC" },
  midway: { minLat: 49.0, maxLat: 49.04, minLng: -118.78, maxLng: -118.73, name: "Midway, BC" },
  millbay: { minLat: 48.63, maxLat: 48.67, minLng: -123.57, maxLng: -123.52, name: "Mill Bay, BC" },
  montrose: { minLat: 49.1, maxLat: 49.14, minLng: -117.62, maxLng: -117.57, name: "Montrose, BC" },
  nakusp: { minLat: 50.23, maxLat: 50.27, minLng: -117.82, maxLng: -117.77, name: "Nakusp, BC" },
  naramata: { minLat: 49.58, maxLat: 49.62, minLng: -119.6, maxLng: -119.55, name: "Naramata, BC" },
  newdenver: { minLat: 49.98, maxLat: 50.02, minLng: -117.38, maxLng: -117.33, name: "New Denver, BC" },
  newhazelton: { minLat: 55.25, maxLat: 55.29, minLng: -127.6, maxLng: -127.55, name: "New Hazelton, BC" },
  northsaanich: { minLat: 48.6, maxLat: 48.64, minLng: -123.42, maxLng: -123.38, name: "North Saanich, BC" },
  oliver: { minLat: 49.17, maxLat: 49.21, minLng: -119.57, maxLng: -119.52, name: "Oliver, BC" },
  osoyoos: { minLat: 49.02, maxLat: 49.06, minLng: -119.47, maxLng: -119.42, name: "Osoyoos, BC" },
  parksvile: { minLat: 49.32, maxLat: 49.36, minLng: -124.35, maxLng: -124.3, name: "Parksville, BC" },
  peachland: { minLat: 49.77, maxLat: 49.81, minLng: -119.77, maxLng: -119.72, name: "Peachland, BC" },
  pemberton: { minLat: 50.32, maxLat: 50.36, minLng: -122.82, maxLng: -122.77, name: "Pemberton, BC" },
  portclements: { minLat: 53.67, maxLat: 53.71, minLng: -132.18, maxLng: -132.13, name: "Port Clements, BC" },
  porthardy: { minLat: 50.7, maxLat: 50.74, minLng: -127.45, maxLng: -127.4, name: "Port Hardy, BC" },
  portmcneill: { minLat: 50.58, maxLat: 50.62, minLng: -127.1, maxLng: -127.05, name: "Port McNeill, BC" },
  portedward: { minLat: 54.22, maxLat: 54.26, minLng: -130.28, maxLng: -130.23, name: "Port Edward, BC" },
  pouce: { minLat: 55.7, maxLat: 55.74, minLng: -120.12, maxLng: -120.07, name: "Pouce Coupe, BC" },
  qualicumbeach: { minLat: 49.33, maxLat: 49.37, minLng: -124.45, maxLng: -124.4, name: "Qualicum Beach, BC" },
  queenchar: { minLat: 53.25, maxLat: 53.29, minLng: -132.08, maxLng: -132.03, name: "Queen Charlotte, BC" },
  quesnel: { minLat: 52.97, maxLat: 53.01, minLng: -122.5, maxLng: -122.45, name: "Quesnel, BC" },
  radium: { minLat: 50.62, maxLat: 50.66, minLng: -116.08, maxLng: -116.03, name: "Radium Hot Springs, BC" },
  salmonarm: { minLat: 50.68, maxLat: 50.72, minLng: -119.3, maxLng: -119.25, name: "Salmon Arm, BC" },
  sayward: { minLat: 50.38, maxLat: 50.42, minLng: -125.97, maxLng: -125.92, name: "Sayward, BC" },
  shawniganlake: { minLat: 48.62, maxLat: 48.66, minLng: -123.65, maxLng: -123.6, name: "Shawnigan Lake, BC" },
  sicamous: { minLat: 50.83, maxLat: 50.87, minLng: -118.98, maxLng: -118.93, name: "Sicamous, BC" },
  sidney: { minLat: 48.64, maxLat: 48.68, minLng: -123.42, maxLng: -123.38, name: "Sidney, BC" },
  silverton: { minLat: 49.95, maxLat: 49.99, minLng: -117.4, maxLng: -117.35, name: "Silverton, BC" },
  slocan: { minLat: 49.75, maxLat: 49.79, minLng: -117.48, maxLng: -117.43, name: "Slocan, BC" },
  sooke: { minLat: 48.37, maxLat: 48.41, minLng: -123.75, maxLng: -123.7, name: "Sooke, BC" },
  sorrentino: { minLat: 50.87, maxLat: 50.91, minLng: -119.52, maxLng: -119.47, name: "Sorrento, BC" },
  sparwood: { minLat: 49.72, maxLat: 49.76, minLng: -114.9, maxLng: -114.85, name: "Sparwood, BC" },
  spencesbridge: { minLat: 50.42, maxLat: 50.46, minLng: -121.35, maxLng: -121.3, name: "Spences Bridge, BC" },
  stewart: { minLat: 55.92, maxLat: 55.96, minLng: -129.98, maxLng: -129.93, name: "Stewart, BC" },
  summerland: { minLat: 49.58, maxLat: 49.62, minLng: -119.68, maxLng: -119.63, name: "Summerland, BC" },
  sunpeaks: { minLat: 50.87, maxLat: 50.91, minLng: -119.92, maxLng: -119.87, name: "Sun Peaks, BC" },
  tahsis: { minLat: 49.9, maxLat: 49.94, minLng: -126.67, maxLng: -126.62, name: "Tahsis, BC" },
  telkwa: { minLat: 54.68, maxLat: 54.72, minLng: -127.05, maxLng: -127.0, name: "Telkwa, BC" },
  tofino: { minLat: 49.14, maxLat: 49.18, minLng: -125.92, maxLng: -125.88, name: "Tofino, BC" },
  tumbler: { minLat: 55.12, maxLat: 55.16, minLng: -121.0, maxLng: -120.95, name: "Tumbler Ridge, BC" },
  ucluelet: { minLat: 48.93, maxLat: 48.97, minLng: -125.55, maxLng: -125.5, name: "Ucluelet, BC" },
  valemount: { minLat: 52.82, maxLat: 52.86, minLng: -119.28, maxLng: -119.23, name: "Valemount, BC" },
  vanderhoof: { minLat: 54.02, maxLat: 54.06, minLng: -124.02, maxLng: -123.97, name: "Vanderhoof, BC" },
  viewroyal: { minLat: 48.45, maxLat: 48.49, minLng: -123.45, maxLng: -123.4, name: "View Royal, BC" },
  warfield: { minLat: 49.1, maxLat: 49.14, minLng: -117.72, maxLng: -117.67, name: "Warfield, BC" },
  wells: { minLat: 53.1, maxLat: 53.14, minLng: -121.57, maxLng: -121.52, name: "Wells, BC" },
  westkelowna: { minLat: 49.85, maxLat: 49.89, minLng: -119.58, maxLng: -119.53, name: "West Kelowna, BC" },
  williams: { minLat: 52.12, maxLat: 52.16, minLng: -122.17, maxLng: -122.12, name: "Williams Lake, BC" },
  zeballos: { minLat: 49.97, maxLat: 50.01, minLng: -126.85, maxLng: -126.8, name: "Zeballos, BC" },
  aldergrove: { minLat: 49.05, maxLat: 49.09, minLng: -122.48, maxLng: -122.43, name: "Aldergrove, BC" },
  alert: { minLat: 50.58, maxLat: 50.62, minLng: -127.0, maxLng: -126.95, name: "Alert Bay, BC" },
  anmore: { minLat: 49.32, maxLat: 49.36, minLng: -122.87, maxLng: -122.82, name: "Anmore, BC" },
  belcarra: { minLat: 49.32, maxLat: 49.36, minLng: -122.92, maxLng: -122.87, name: "Belcarra, BC" },
  bowen: { minLat: 49.37, maxLat: 49.41, minLng: -123.38, maxLng: -123.33, name: "Bowen Island, BC" },
  burnsla: { minLat: 54.22, maxLat: 54.26, minLng: -125.77, maxLng: -125.72, name: "Burns Lake, BC" },
  canmore: { minLat: 51.07, maxLat: 51.1, minLng: -115.37, maxLng: -115.32, name: "Canmore, AB" },
  centralsaanich: { minLat: 48.52, maxLat: 48.56, minLng: -123.42, maxLng: -123.37, name: "Central Saanich, BC" },
  chetwynd: { minLat: 55.68, maxLat: 55.72, minLng: -121.65, maxLng: -121.6, name: "Chetwynd, BC" },
  coldstream: { minLat: 50.22, maxLat: 50.26, minLng: -119.18, maxLng: -119.13, name: "Coldstream, BC" },
  colwood: { minLat: 48.42, maxLat: 48.46, minLng: -123.5, maxLng: -123.45, name: "Colwood, BC" },
  crescentbc: { minLat: 49.03, maxLat: 49.07, minLng: -122.88, maxLng: -122.83, name: "Crescent Beach, BC" },
  elkford2: { minLat: 50.0, maxLat: 50.04, minLng: -114.92, maxLng: -114.87, name: "Elkford, BC" },
  fraserlake: { minLat: 54.05, maxLat: 54.09, minLng: -124.87, maxLng: -124.82, name: "Fraser Lake, BC" },
  fortfrasier: { minLat: 54.05, maxLat: 54.09, minLng: -124.5, maxLng: -124.45, name: "Fort Fraser, BC" },
  fortstjames: { minLat: 54.43, maxLat: 54.47, minLng: -124.28, maxLng: -124.23, name: "Fort St. James, BC" },
  golfislands: { minLat: 48.82, maxLat: 48.86, minLng: -123.42, maxLng: -123.37, name: "Salt Spring Island, BC" },
  granisle: { minLat: 54.97, maxLat: 55.01, minLng: -126.25, maxLng: -126.2, name: "Granisle, BC" },
  hazeltoin: { minLat: 55.25, maxLat: 55.29, minLng: -127.67, maxLng: -127.62, name: "Hazelton, BC" },
  highlandvalley: { minLat: 50.47, maxLat: 50.51, minLng: -121.02, maxLng: -120.97, name: "Highland Valley, BC" },
  horsefly: { minLat: 52.35, maxLat: 52.39, minLng: -121.42, maxLng: -121.37, name: "Horsefly, BC" },
  hudsonhope: { minLat: 56.02, maxLat: 56.06, minLng: -121.92, maxLng: -121.87, name: "Hudson's Hope, BC" },
  langford: { minLat: 48.45, maxLat: 48.49, minLng: -123.52, maxLng: -123.47, name: "Langford, BC" },
  lions: { minLat: 49.45, maxLat: 49.49, minLng: -123.27, maxLng: -123.22, name: "Lions Bay, BC" },
  loganlake: { minLat: 50.48, maxLat: 50.52, minLng: -120.82, maxLng: -120.77, name: "Logan Lake, BC" },
  lynnvalley: { minLat: 49.35, maxLat: 49.39, minLng: -123.05, maxLng: -123.0, name: "Lynn Valley, BC" },
  malahat: { minLat: 48.55, maxLat: 48.59, minLng: -123.55, maxLng: -123.5, name: "Malahat, BC" },
  manning: { minLat: 56.9, maxLat: 56.94, minLng: -117.68, maxLng: -117.63, name: "Manning, AB" },
  metchosin: { minLat: 48.37, maxLat: 48.41, minLng: -123.55, maxLng: -123.5, name: "Metchosin, BC" },
  missionbc: { minLat: 49.12, maxLat: 49.16, minLng: -122.35, maxLng: -122.3, name: "Mission, BC" },
  northcowichan: { minLat: 48.85, maxLat: 48.89, minLng: -123.75, maxLng: -123.7, name: "North Cowichan, BC" },
  oak: { minLat: 48.42, maxLat: 48.46, minLng: -123.32, maxLng: -123.27, name: "Oak Bay, BC" },
  oliverstown: { minLat: 49.17, maxLat: 49.21, minLng: -119.55, maxLng: -119.5, name: "Oliver, BC" },
  peachlandtown: { minLat: 49.77, maxLat: 49.81, minLng: -119.75, maxLng: -119.7, name: "Peachland, BC" },
  pembertonmeadows: { minLat: 50.28, maxLat: 50.32, minLng: -122.78, maxLng: -122.73, name: "Pemberton Meadows, BC" },
  pender: { minLat: 48.78, maxLat: 48.82, minLng: -123.28, maxLng: -123.23, name: "Pender Island, BC" },
  revy: { minLat: 50.98, maxLat: 51.02, minLng: -118.22, maxLng: -118.17, name: "Revelstoke, BC" },
  richmondhillbc: { minLat: 54.4, maxLat: 54.44, minLng: -130.45, maxLng: -130.4, name: "Ridley Island, BC" },
  rosedale: { minLat: 49.18, maxLat: 49.22, minLng: -121.78, maxLng: -121.73, name: "Rosedale, BC" },
  saanich: { minLat: 48.48, maxLat: 48.52, minLng: -123.38, maxLng: -123.33, name: "Saanich, BC" },
  saanichton: { minLat: 48.58, maxLat: 48.62, minLng: -123.42, maxLng: -123.37, name: "Saanichton, BC" },
  sall: { minLat: 48.82, maxLat: 48.86, minLng: -123.5, maxLng: -123.45, name: "Salt Spring Island, BC" },
  scotch: { minLat: 50.55, maxLat: 50.59, minLng: -121.35, maxLng: -121.3, name: "Scotch Creek, BC" },
  seton: { minLat: 50.68, maxLat: 50.72, minLng: -122.18, maxLng: -122.13, name: "Seton Portage, BC" },
  seymour: { minLat: 50.78, maxLat: 50.82, minLng: -119.28, maxLng: -119.23, name: "Seymour Arm, BC" },
  sparwood2: { minLat: 49.73, maxLat: 49.77, minLng: -114.88, maxLng: -114.83, name: "Sparwood, BC" },
  spallum: { minLat: 50.42, maxLat: 50.46, minLng: -119.35, maxLng: -119.3, name: "Spallumcheen, BC" },
  squamishtown: { minLat: 49.7, maxLat: 49.74, minLng: -123.17, maxLng: -123.12, name: "Squamish, BC" },
  tahsishead: { minLat: 49.92, maxLat: 49.96, minLng: -126.65, maxLng: -126.6, name: "Tahsis, BC" },
  taylorbc: { minLat: 56.15, maxLat: 56.19, minLng: -120.7, maxLng: -120.65, name: "Taylor, BC" },
  tulameen: { minLat: 49.52, maxLat: 49.56, minLng: -120.82, maxLng: -120.77, name: "Tulameen, BC" },
  westbank: { minLat: 49.85, maxLat: 49.89, minLng: -119.62, maxLng: -119.57, name: "Westbank, BC" },
  westshore: { minLat: 48.45, maxLat: 48.49, minLng: -123.48, maxLng: -123.43, name: "Westshore, BC" },
  whiteroack: { minLat: 49.02, maxLat: 49.06, minLng: -122.82, maxLng: -122.77, name: "White Rock, BC" },
  willowriver: { minLat: 53.55, maxLat: 53.59, minLng: -122.48, maxLng: -122.43, name: "Willow River, BC" },
  winfield: { minLat: 50.02, maxLat: 50.06, minLng: -119.42, maxLng: -119.37, name: "Winfield, BC" },
  youbou: { minLat: 48.87, maxLat: 48.91, minLng: -124.18, maxLng: -124.13, name: "Youbou, BC" },
  zeb: { minLat: 49.98, maxLat: 50.02, minLng: -126.82, maxLng: -126.77, name: "Zeballos, BC" },

  // Ontario Cities
  toronto: { minLat: 43.5, maxLat: 43.9, minLng: -79.7, maxLng: -79.1, name: "Toronto, ON" },
  ottawa: { minLat: 45.2, maxLat: 45.6, minLng: -75.9, maxLng: -75.4, name: "Ottawa, ON" },
  hamilton: { minLat: 43.2, maxLat: 43.4, minLng: -80.0, maxLng: -79.7, name: "Hamilton, ON" },
  mississauga: { minLat: 43.5, maxLat: 43.7, minLng: -79.7, maxLng: -79.5, name: "Mississauga, ON" },
  brampton: { minLat: 43.6, maxLat: 43.8, minLng: -79.8, maxLng: -79.6, name: "Brampton, ON" },
  londonon: { minLat: 42.9, maxLat: 43.1, minLng: -81.3, maxLng: -81.1, name: "London, ON" },
  markham: { minLat: 43.8, maxLat: 43.9, minLng: -79.4, maxLng: -79.2, name: "Markham, ON" },
  vaughan: { minLat: 43.8, maxLat: 43.9, minLng: -79.6, maxLng: -79.4, name: "Vaughan, ON" },
  kitchener: { minLat: 43.4, maxLat: 43.5, minLng: -80.5, maxLng: -80.4, name: "Kitchener, ON" },
  waterloo: { minLat: 45.33, maxLat: 45.37, minLng: -72.52, maxLng: -72.47, name: "Waterloo, QC" },
  cambridge: { minLat: 43.3, maxLat: 43.4, minLng: -80.4, maxLng: -80.3, name: "Cambridge, ON" },
  windsor: { minLat: 45.57, maxLat: 45.61, minLng: -71.98, maxLng: -71.93, name: "Windsor, QC" },
  burlington: { minLat: 43.3, maxLat: 43.4, minLng: -79.9, maxLng: -79.7, name: "Burlington, ON" },
  oakville: { minLat: 43.4, maxLat: 43.5, minLng: -79.8, maxLng: -79.6, name: "Oakville, ON" },
  richmondhill: { minLat: 43.8, maxLat: 43.9, minLng: -79.5, maxLng: -79.4, name: "Richmond Hill, ON" },
  oshawa: { minLat: 43.8, maxLat: 43.9, minLng: -78.9, maxLng: -78.8, name: "Oshawa, ON" },
  barrie: { minLat: 44.3, maxLat: 44.4, minLng: -79.8, maxLng: -79.6, name: "Barrie, ON" },
  guelph: { minLat: 43.5, maxLat: 43.6, minLng: -80.3, maxLng: -80.2, name: "Guelph, ON" },
  kingston: { minLat: 44.2, maxLat: 44.3, minLng: -76.6, maxLng: -76.4, name: "Kingston, ON" },
  stcatharines: { minLat: 43.1, maxLat: 43.2, minLng: -79.3, maxLng: -79.2, name: "St. Catharines, ON" },
  niagarafalls: { minLat: 43.0, maxLat: 43.1, minLng: -79.1, maxLng: -79.0, name: "Niagara Falls, ON" },
  ajax: { minLat: 43.8, maxLat: 43.9, minLng: -79.1, maxLng: -79.0, name: "Ajax, ON" },
  pickering: { minLat: 43.8, maxLat: 43.9, minLng: -79.1, maxLng: -79.0, name: "Pickering, ON" },
  whitby: { minLat: 43.87, maxLat: 43.91, minLng: -78.95, maxLng: -78.9, name: "Whitby, ON" },
  peterborough: { minLat: 44.2, maxLat: 44.4, minLng: -78.4, maxLng: -78.2, name: "Peterborough, ON" },
  belleville: { minLat: 44.1, maxLat: 44.2, minLng: -77.5, maxLng: -77.3, name: "Belleville, ON" },
  sarnia: { minLat: 42.9, maxLat: 43.0, minLng: -82.5, maxLng: -82.3, name: "Sarnia, ON" },
  saultstemarie: { minLat: 43.87, maxLat: 43.91, minLng: -65.13, maxLng: -65.08, name: "Shelburne, NS" },
  thunderbay: { minLat: 48.3, maxLat: 48.5, minLng: -89.4, maxLng: -89.1, name: "Thunder Bay, ON" },
  sudbury: { minLat: 46.4, maxLat: 46.6, minLng: -81.1, maxLng: -80.9, name: "Sudbury, ON" },
  northbay: { minLat: 46.2, maxLat: 46.4, minLng: -79.6, maxLng: -79.4, name: "North Bay, ON" },

  // Ontario Small Towns
  cobourg: { minLat: 43.95, maxLat: 44.0, minLng: -78.2, maxLng: -78.15, name: "Cobourg, ON" },
  porthopeont: { minLat: 43.92, maxLat: 43.98, minLng: -78.32, maxLng: -78.28, name: "Port Hope, ON" },
  collingwood: { minLat: 44.48, maxLat: 44.52, minLng: -80.25, maxLng: -80.2, name: "Collingwood, ON" },
  wasaga: { minLat: 44.5, maxLat: 44.55, minLng: -80.05, maxLng: -79.95, name: "Wasaga Beach, ON" },
  midland: { minLat: 44.73, maxLat: 44.78, minLng: -79.9, maxLng: -79.85, name: "Midland, ON" },
  penetanguishene: { minLat: 44.75, maxLat: 44.8, minLng: -79.95, maxLng: -79.9, name: "Penetanguishene, ON" },
  orillia: { minLat: 44.58, maxLat: 44.63, minLng: -79.45, maxLng: -79.4, name: "Orillia, ON" },
  gravenhurst: { minLat: 44.9, maxLat: 44.95, minLng: -79.4, maxLng: -79.35, name: "Gravenhurst, ON" },
  bracebridge: { minLat: 45.02, maxLat: 45.07, minLng: -79.32, maxLng: -79.28, name: "Bracebridge, ON" },
  huntsville: { minLat: 45.32, maxLat: 45.37, minLng: -79.25, maxLng: -79.2, name: "Huntsville, ON" },
  parry: { minLat: 45.32, maxLat: 45.37, minLng: -80.05, maxLng: -80.0, name: "Parry Sound, ON" },
  kenora: { minLat: 49.75, maxLat: 49.8, minLng: -94.5, maxLng: -94.45, name: "Kenora, ON" },
  dryden: { minLat: 49.77, maxLat: 49.82, minLng: -92.85, maxLng: -92.8, name: "Dryden, ON" },
  fortfrances: { minLat: 48.6, maxLat: 48.65, minLng: -93.42, maxLng: -93.38, name: "Fort Frances, ON" },
  timmons: { minLat: 48.45, maxLat: 48.52, minLng: -81.38, maxLng: -81.32, name: "Timmins, ON" },
  kapuskasing: { minLat: 49.4, maxLat: 49.45, minLng: -82.45, maxLng: -82.4, name: "Kapuskasing, ON" },
  hearst: { minLat: 49.67, maxLat: 49.72, minLng: -83.68, maxLng: -83.62, name: "Hearst, ON" },
  elliotlake: { minLat: 46.38, maxLat: 46.42, minLng: -82.68, maxLng: -82.62, name: "Elliot Lake, ON" },
  espanola: { minLat: 46.25, maxLat: 46.28, minLng: -81.78, maxLng: -81.72, name: "Espanola, ON" },
  pembroke: { minLat: 45.82, maxLat: 45.87, minLng: -77.12, maxLng: -77.08, name: "Pembroke, ON" },
  renfrew: { minLat: 45.45, maxLat: 45.5, minLng: -76.7, maxLng: -76.65, name: "Renfrew, ON" },
  smithfalls: { minLat: 44.9, maxLat: 44.95, minLng: -76.05, maxLng: -76.0, name: "Smiths Falls, ON" },
  perth: { minLat: -32.0, maxLat: -31.9, minLng: 115.8, maxLng: 115.9, name: "Perth, Australia" },
  carletonplace: { minLat: 45.12, maxLat: 45.16, minLng: -76.18, maxLng: -76.12, name: "Carleton Place, ON" },
  arnprior: { minLat: 45.42, maxLat: 45.47, minLng: -76.38, maxLng: -76.32, name: "Arnprior, ON" },
  cornwall: { minLat: 46.2, maxLat: 46.24, minLng: -63.2, maxLng: -63.15, name: "Cornwall, PE" },
  brockville: { minLat: 44.58, maxLat: 44.63, minLng: -75.72, maxLng: -75.65, name: "Brockville, ON" },
  prescott: { minLat: 44.7, maxLat: 44.75, minLng: -75.55, maxLng: -75.5, name: "Prescott, ON" },
  gananoque: { minLat: 44.32, maxLat: 44.36, minLng: -76.18, maxLng: -76.12, name: "Gananoque, ON" },
  napanee: { minLat: 44.23, maxLat: 44.28, minLng: -76.98, maxLng: -76.92, name: "Napanee, ON" },

  // Ontario Additional Small Towns (250+)
  acton: { minLat: 43.62, maxLat: 43.66, minLng: -80.05, maxLng: -80.0, name: "Acton, ON" },
  alexandria: { minLat: 45.3, maxLat: 45.34, minLng: -74.65, maxLng: -74.6, name: "Alexandria, ON" },
  alliston: { minLat: 44.15, maxLat: 44.19, minLng: -79.88, maxLng: -79.83, name: "Alliston, ON" },
  almonte: { minLat: 45.22, maxLat: 45.26, minLng: -76.2, maxLng: -76.15, name: "Almonte, ON" },
  angus: { minLat: 44.32, maxLat: 44.36, minLng: -79.88, maxLng: -79.83, name: "Angus, ON" },
  arnprioron: { minLat: 45.42, maxLat: 45.46, minLng: -76.38, maxLng: -76.33, name: "Arnprior, ON" },
  athens: { minLat: 37.9, maxLat: 38.0, minLng: 23.7, maxLng: 23.8, name: "Athens, Greece" },
  atikokan: { minLat: 48.75, maxLat: 48.79, minLng: -91.63, maxLng: -91.58, name: "Atikokan, ON" },
  aurora: { minLat: 44.0, maxLat: 44.04, minLng: -79.48, maxLng: -79.43, name: "Aurora, ON" },
  aylmer: { minLat: 42.77, maxLat: 42.81, minLng: -80.98, maxLng: -80.93, name: "Aylmer, ON" },
  bancroft: { minLat: 45.05, maxLat: 45.09, minLng: -77.88, maxLng: -77.83, name: "Bancroft, ON" },
  barry: { minLat: 44.12, maxLat: 44.16, minLng: -79.8, maxLng: -79.75, name: "Barrys Bay, ON" },
  beeton: { minLat: 44.08, maxLat: 44.12, minLng: -79.78, maxLng: -79.73, name: "Beeton, ON" },
  blenheim: { minLat: 42.3, maxLat: 42.34, minLng: -82.05, maxLng: -82.0, name: "Blenheim, ON" },
  blind: { minLat: 46.18, maxLat: 46.22, minLng: -82.98, maxLng: -82.93, name: "Blind River, ON" },
  bobcaygeon: { minLat: 44.52, maxLat: 44.56, minLng: -78.55, maxLng: -78.5, name: "Bobcaygeon, ON" },
  bolton: { minLat: 43.87, maxLat: 43.91, minLng: -79.75, maxLng: -79.7, name: "Bolton, ON" },
  bowmanville: { minLat: 43.9, maxLat: 43.94, minLng: -78.7, maxLng: -78.65, name: "Bowmanville, ON" },
  bradford: { minLat: 44.12, maxLat: 44.16, minLng: -79.58, maxLng: -79.53, name: "Bradford, ON" },
  brightonon: { minLat: 44.03, maxLat: 44.07, minLng: -77.78, maxLng: -77.73, name: "Brighton, ON" },
  burfordont: { minLat: 43.1, maxLat: 43.14, minLng: -80.45, maxLng: -80.4, name: "Burford, ON" },
  caledoniabrant: { minLat: 42.95, maxLat: 42.99, minLng: -79.95, maxLng: -79.9, name: "Caledonia, ON" },
  camlachie: { minLat: 43.0, maxLat: 43.04, minLng: -82.15, maxLng: -82.1, name: "Camlachie, ON" },
  campbellford: { minLat: 44.3, maxLat: 44.34, minLng: -77.82, maxLng: -77.77, name: "Campbellford, ON" },
  cardens: { minLat: 44.35, maxLat: 44.39, minLng: -79.1, maxLng: -79.05, name: "Cannington, ON" },
  casselman: { minLat: 45.3, maxLat: 45.34, minLng: -75.1, maxLng: -75.05, name: "Casselman, ON" },
  chapleau: { minLat: 47.83, maxLat: 47.87, minLng: -83.42, maxLng: -83.37, name: "Chapleau, ON" },
  chatsworth: { minLat: 44.42, maxLat: 44.46, minLng: -80.92, maxLng: -80.87, name: "Chatsworth, ON" },
  chesley: { minLat: 44.3, maxLat: 44.34, minLng: -81.1, maxLng: -81.05, name: "Chesley, ON" },
  clearview: { minLat: 44.38, maxLat: 44.42, minLng: -80.08, maxLng: -80.03, name: "Clearview, ON" },

  cobalt: { minLat: 47.38, maxLat: 47.42, minLng: -79.7, maxLng: -79.65, name: "Cobalt, ON" },
  coboconk: { minLat: 44.65, maxLat: 44.69, minLng: -78.98, maxLng: -78.93, name: "Coboconk, ON" },
  cochrane: { minLat: 51.18, maxLat: 51.21, minLng: -114.49, maxLng: -114.44, name: "Cochrane, AB" },
  colborne: { minLat: 44.0, maxLat: 44.04, minLng: -77.9, maxLng: -77.85, name: "Colborne, ON" },
  coldwater: { minLat: 44.7, maxLat: 44.74, minLng: -79.68, maxLng: -79.63, name: "Coldwater, ON" },
  courtice: { minLat: 43.87, maxLat: 43.91, minLng: -78.8, maxLng: -78.75, name: "Courtice, ON" },
  deep: { minLat: 46.12, maxLat: 46.16, minLng: -80.02, maxLng: -79.97, name: "Deep River, ON" },
  delhi: { minLat: 28.5, maxLat: 28.7, minLng: 77.1, maxLng: 77.3, name: "Delhi, India" },
  deseronto: { minLat: 44.18, maxLat: 44.22, minLng: -77.05, maxLng: -77.0, name: "Deseronto, ON" },
  dorset: { minLat: 45.22, maxLat: 45.26, minLng: -78.95, maxLng: -78.9, name: "Dorset, ON" },
  drayton: { minLat: 53.22, maxLat: 53.26, minLng: -114.98, maxLng: -114.93, name: "Drayton Valley, AB" },
  dresden: { minLat: 42.58, maxLat: 42.62, minLng: -82.22, maxLng: -82.17, name: "Dresden, ON" },
  dundalk: { minLat: 44.17, maxLat: 44.21, minLng: -80.38, maxLng: -80.33, name: "Dundalk, ON" },
  dundas: { minLat: 43.27, maxLat: 43.31, minLng: -79.98, maxLng: -79.93, name: "Dundas, ON" },
  dungannon: { minLat: 43.72, maxLat: 43.76, minLng: -81.65, maxLng: -81.6, name: "Dungannon, ON" },
  dunnville: { minLat: 42.9, maxLat: 42.94, minLng: -79.62, maxLng: -79.57, name: "Dunnville, ON" },
  durham: { minLat: 44.17, maxLat: 44.21, minLng: -80.82, maxLng: -80.77, name: "Durham, ON" },
  dutton: { minLat: 42.65, maxLat: 42.69, minLng: -81.52, maxLng: -81.47, name: "Dutton, ON" },
  eganville: { minLat: 45.53, maxLat: 45.57, minLng: -77.12, maxLng: -77.07, name: "Eganville, ON" },
  elgin: { minLat: 44.75, maxLat: 44.79, minLng: -76.42, maxLng: -76.37, name: "Elgin, ON" },
  elmira: { minLat: 43.58, maxLat: 43.62, minLng: -80.57, maxLng: -80.52, name: "Elmira, ON" },
  elora: { minLat: 43.68, maxLat: 43.72, minLng: -80.45, maxLng: -80.4, name: "Elora, ON" },
  embrun: { minLat: 45.27, maxLat: 45.31, minLng: -75.3, maxLng: -75.25, name: "Embrun, ON" },
  englehart: { minLat: 47.82, maxLat: 47.86, minLng: -79.88, maxLng: -79.83, name: "Englehart, ON" },
  erin: { minLat: 43.77, maxLat: 43.81, minLng: -80.07, maxLng: -80.02, name: "Erin, ON" },
  essex: { minLat: 42.17, maxLat: 42.21, minLng: -82.85, maxLng: -82.8, name: "Essex, ON" },
  exeter: { minLat: 43.35, maxLat: 43.39, minLng: -81.48, maxLng: -81.43, name: "Exeter, ON" },
  fenelon: { minLat: 44.53, maxLat: 44.57, minLng: -78.75, maxLng: -78.7, name: "Fenelon Falls, ON" },
  fergus: { minLat: 43.7, maxLat: 43.74, minLng: -80.38, maxLng: -80.33, name: "Fergus, ON" },
  flesherton: { minLat: 44.25, maxLat: 44.29, minLng: -80.55, maxLng: -80.5, name: "Flesherton, ON" },
  fonthill: { minLat: 43.03, maxLat: 43.07, minLng: -79.3, maxLng: -79.25, name: "Fonthill, ON" },
  forestont: { minLat: 43.1, maxLat: 43.14, minLng: -81.72, maxLng: -81.67, name: "Forest, ON" },
  formosa: { minLat: 44.0, maxLat: 44.04, minLng: -81.28, maxLng: -81.23, name: "Formosa, ON" },
  forterie: { minLat: 42.9, maxLat: 42.94, minLng: -79.05, maxLng: -79.0, name: "Fort Erie, ON" },
  gananon: { minLat: 44.33, maxLat: 44.37, minLng: -76.17, maxLng: -76.12, name: "Gananoque, ON" },
  georginaon: { minLat: 44.27, maxLat: 44.31, minLng: -79.28, maxLng: -79.23, name: "Georgina, ON" },
  glencoe: { minLat: 42.75, maxLat: 42.79, minLng: -81.72, maxLng: -81.67, name: "Glencoe, ON" },
  goderich: { minLat: 43.73, maxLat: 43.77, minLng: -81.72, maxLng: -81.67, name: "Goderich, ON" },
  gore: { minLat: 45.97, maxLat: 46.01, minLng: -80.22, maxLng: -80.17, name: "Gore Bay, ON" },
  grandvalley: { minLat: 43.88, maxLat: 43.92, minLng: -80.32, maxLng: -80.27, name: "Grand Valley, ON" },
  grimsby: { minLat: 43.18, maxLat: 43.22, minLng: -79.57, maxLng: -79.52, name: "Grimsby, ON" },
  hagersville: { minLat: 42.93, maxLat: 42.97, minLng: -80.07, maxLng: -80.02, name: "Hagersville, ON" },
  haliburton: { minLat: 45.03, maxLat: 45.07, minLng: -78.53, maxLng: -78.48, name: "Haliburton, ON" },
  hanover: { minLat: 44.15, maxLat: 44.19, minLng: -81.05, maxLng: -81.0, name: "Hanover, ON" },
  harriston: { minLat: 43.9, maxLat: 43.94, minLng: -80.88, maxLng: -80.83, name: "Harriston, ON" },
  harrow: { minLat: 42.03, maxLat: 42.07, minLng: -82.93, maxLng: -82.88, name: "Harrow, ON" },
  hastingson: { minLat: 44.3, maxLat: 44.34, minLng: -77.95, maxLng: -77.9, name: "Hastings, ON" },
  hawkesbury: { minLat: 45.6, maxLat: 45.64, minLng: -74.62, maxLng: -74.57, name: "Hawkesbury, ON" },
  hensall: { minLat: 43.43, maxLat: 43.47, minLng: -81.52, maxLng: -81.47, name: "Hensall, ON" },
  hepworth: { minLat: 44.62, maxLat: 44.66, minLng: -81.15, maxLng: -81.1, name: "Hepworth, ON" },
  highlandson: { minLat: 45.05, maxLat: 45.09, minLng: -78.68, maxLng: -78.63, name: "Highlands, ON" },
  hornepayne: { minLat: 49.2, maxLat: 49.24, minLng: -84.78, maxLng: -84.73, name: "Hornepayne, ON" },
  ingersoll: { minLat: 43.03, maxLat: 43.07, minLng: -80.9, maxLng: -80.85, name: "Ingersoll, ON" },
  iroquoisfalls: { minLat: 48.75, maxLat: 48.79, minLng: -80.68, maxLng: -80.63, name: "Iroquois Falls, ON" },
  jarvis: { minLat: 42.88, maxLat: 42.92, minLng: -80.07, maxLng: -80.02, name: "Jarvis, ON" },
  kananaskis: { minLat: 50.93, maxLat: 50.97, minLng: -79.05, maxLng: -79.0, name: "Kakabeka Falls, ON" },
  kemptville: { minLat: 45.0, maxLat: 45.04, minLng: -75.65, maxLng: -75.6, name: "Kemptville, ON" },
  killaloe: { minLat: 45.55, maxLat: 45.59, minLng: -77.42, maxLng: -77.37, name: "Killaloe, ON" },
  kincardine: { minLat: 44.18, maxLat: 44.22, minLng: -81.65, maxLng: -81.6, name: "Kincardine, ON" },
  kingsville: { minLat: 42.03, maxLat: 42.07, minLng: -82.75, maxLng: -82.7, name: "Kingsville, ON" },
  kirkfield: { minLat: 44.57, maxLat: 44.61, minLng: -79.15, maxLng: -79.1, name: "Kirkfield, ON" },
  kirkland: { minLat: 48.15, maxLat: 48.19, minLng: -80.05, maxLng: -80.0, name: "Kirkland Lake, ON" },
  lakefield: { minLat: 44.42, maxLat: 44.46, minLng: -78.28, maxLng: -78.23, name: "Lakefield, ON" },
  lakeofbays: { minLat: 45.28, maxLat: 45.32, minLng: -79.08, maxLng: -79.03, name: "Lake of Bays, ON" },
  lancaster: { minLat: 45.12, maxLat: 45.16, minLng: -74.52, maxLng: -74.47, name: "Lancaster, ON" },
  leamington: { minLat: 42.05, maxLat: 42.09, minLng: -82.62, maxLng: -82.57, name: "Leamington, ON" },
  lindsay: { minLat: 44.35, maxLat: 44.39, minLng: -78.75, maxLng: -78.7, name: "Lindsay, ON" },
  listowel: { minLat: 43.72, maxLat: 43.76, minLng: -80.98, maxLng: -80.93, name: "Listowel, ON" },
  littlecurrent: { minLat: 45.97, maxLat: 46.01, minLng: -81.93, maxLng: -81.88, name: "Little Current, ON" },
  lucknow: { minLat: 43.95, maxLat: 43.99, minLng: -81.52, maxLng: -81.47, name: "Lucknow, ON" },
  madoc: { minLat: 44.5, maxLat: 44.54, minLng: -77.48, maxLng: -77.43, name: "Madoc, ON" },
  manitowaning: { minLat: 45.77, maxLat: 45.81, minLng: -81.8, maxLng: -81.75, name: "Manitowaning, ON" },
  marathon: { minLat: 48.75, maxLat: 48.79, minLng: -86.38, maxLng: -86.33, name: "Marathon, ON" },
  markdale: { minLat: 44.32, maxLat: 44.36, minLng: -80.65, maxLng: -80.6, name: "Markdale, ON" },
  marmora: { minLat: 44.48, maxLat: 44.52, minLng: -77.68, maxLng: -77.63, name: "Marmora, ON" },
  massey: { minLat: 46.22, maxLat: 46.26, minLng: -82.08, maxLng: -82.03, name: "Massey, ON" },
  mattawa: { minLat: 46.32, maxLat: 46.36, minLng: -78.72, maxLng: -78.67, name: "Mattawa, ON" },
  maxville: { minLat: 45.28, maxLat: 45.32, minLng: -74.88, maxLng: -74.83, name: "Maxville, ON" },
  meaford: { minLat: 44.58, maxLat: 44.62, minLng: -80.62, maxLng: -80.57, name: "Meaford, ON" },
  merrickville: { minLat: 44.9, maxLat: 44.94, minLng: -75.87, maxLng: -75.82, name: "Merrickville, ON" },
  milford: { minLat: 43.95, maxLat: 43.99, minLng: -77.1, maxLng: -77.05, name: "Milford, ON" },
  millbrook: { minLat: 44.15, maxLat: 44.19, minLng: -78.48, maxLng: -78.43, name: "Millbrook, ON" },
  milverton: { minLat: 43.58, maxLat: 43.62, minLng: -80.92, maxLng: -80.87, name: "Milverton, ON" },
  mindemoya: { minLat: 45.75, maxLat: 45.79, minLng: -82.15, maxLng: -82.1, name: "Mindemoya, ON" },
  mindennorth: { minLat: 44.92, maxLat: 44.96, minLng: -78.73, maxLng: -78.68, name: "Minden, ON" },
  mitchell: { minLat: 43.45, maxLat: 43.49, minLng: -81.2, maxLng: -81.15, name: "Mitchell, ON" },
  moorefieldont: { minLat: 43.72, maxLat: 43.76, minLng: -80.68, maxLng: -80.63, name: "Moorefield, ON" },
  morrisburg: { minLat: 44.88, maxLat: 44.92, minLng: -75.2, maxLng: -75.15, name: "Morrisburg, ON" },
  mountalbert: { minLat: 44.12, maxLat: 44.16, minLng: -79.32, maxLng: -79.27, name: "Mount Albert, ON" },
  mountforest: { minLat: 43.97, maxLat: 44.01, minLng: -80.75, maxLng: -80.7, name: "Mount Forest, ON" },
  newdundeeon: { minLat: 43.4, maxLat: 43.44, minLng: -80.58, maxLng: -80.53, name: "New Dundee, ON" },
  newhamburgon: { minLat: 43.38, maxLat: 43.42, minLng: -80.72, maxLng: -80.67, name: "New Hamburg, ON" },
  newliskeard: { minLat: 47.5, maxLat: 47.54, minLng: -79.68, maxLng: -79.63, name: "New Liskeard, ON" },
  newmarket: { minLat: 44.05, maxLat: 44.09, minLng: -79.48, maxLng: -79.43, name: "Newmarket, ON" },
  norwich: { minLat: 42.98, maxLat: 43.02, minLng: -80.6, maxLng: -80.55, name: "Norwich, ON" },
  norwood: { minLat: 44.38, maxLat: 44.42, minLng: -77.98, maxLng: -77.93, name: "Norwood, ON" },
  oakwood: { minLat: 44.37, maxLat: 44.41, minLng: -78.95, maxLng: -78.9, name: "Oakwood, ON" },
  omemee: { minLat: 44.3, maxLat: 44.34, minLng: -78.57, maxLng: -78.52, name: "Omemee, ON" },
  orangeville: { minLat: 45.97, maxLat: 46.01, minLng: -74.82, maxLng: -74.77, name: "Oka, QC" },
  orileaon: { minLat: 44.6, maxLat: 44.64, minLng: -79.45, maxLng: -79.4, name: "Orillia, ON" },
  oromocto: { minLat: 45.83, maxLat: 45.88, minLng: -66.48, maxLng: -66.42, name: "Oromocto, NB" },
  otterville: { minLat: 42.95, maxLat: 42.99, minLng: -80.55, maxLng: -80.5, name: "Otterville, ON" },
  owensound: { minLat: 44.55, maxLat: 44.59, minLng: -80.95, maxLng: -80.9, name: "Owen Sound, ON" },
  paisley: { minLat: 44.3, maxLat: 44.34, minLng: -81.28, maxLng: -81.23, name: "Paisley, ON" },
  palmerston: { minLat: 43.83, maxLat: 43.87, minLng: -80.85, maxLng: -80.8, name: "Palmerston, ON" },
  parisont: { minLat: 43.18, maxLat: 43.22, minLng: -80.4, maxLng: -80.35, name: "Paris, ON" },
  parkhill: { minLat: 43.15, maxLat: 43.19, minLng: -81.68, maxLng: -81.63, name: "Parkhill, ON" },
  peleeisland: { minLat: 41.77, maxLat: 41.81, minLng: -82.68, maxLng: -82.63, name: "Pelee Island, ON" },
  petawawa: { minLat: 45.88, maxLat: 45.92, minLng: -77.32, maxLng: -77.27, name: "Petawawa, ON" },
  petrolia: { minLat: 42.87, maxLat: 42.91, minLng: -82.15, maxLng: -82.1, name: "Petrolia, ON" },
  picton: { minLat: 43.98, maxLat: 44.02, minLng: -77.15, maxLng: -77.1, name: "Picton, ON" },
  plattsville: { minLat: 43.3, maxLat: 43.34, minLng: -80.55, maxLng: -80.5, name: "Plattsville, ON" },
  pointedward: { minLat: 42.98, maxLat: 43.02, minLng: -82.42, maxLng: -82.37, name: "Point Edward, ON" },
  portburwell: { minLat: 42.63, maxLat: 42.67, minLng: -80.82, maxLng: -80.77, name: "Port Burwell, ON" },
  portcarling: { minLat: 45.12, maxLat: 45.16, minLng: -79.58, maxLng: -79.53, name: "Port Carling, ON" },
  portcolborne: { minLat: 42.88, maxLat: 42.92, minLng: -79.27, maxLng: -79.22, name: "Port Colborne, ON" },
  portdover: { minLat: 42.78, maxLat: 42.82, minLng: -80.22, maxLng: -80.17, name: "Port Dover, ON" },
  portelgin: { minLat: 44.43, maxLat: 44.47, minLng: -81.4, maxLng: -81.35, name: "Port Elgin, ON" },
  portperry: { minLat: 44.1, maxLat: 44.14, minLng: -79.0, maxLng: -78.95, name: "Port Perry, ON" },
  portrowan: { minLat: 42.62, maxLat: 42.66, minLng: -80.47, maxLng: -80.42, name: "Port Rowan, ON" },
  portstanley: { minLat: 42.65, maxLat: 42.69, minLng: -81.22, maxLng: -81.17, name: "Port Stanley, ON" },
  powassan: { minLat: 46.05, maxLat: 46.09, minLng: -79.37, maxLng: -79.32, name: "Powassan, ON" },
  rainyriver: { minLat: 48.72, maxLat: 48.76, minLng: -94.58, maxLng: -94.53, name: "Rainy River, ON" },
  redlakeon: { minLat: 51.03, maxLat: 51.07, minLng: -93.85, maxLng: -93.8, name: "Red Lake, ON" },
  ridgetownon: { minLat: 42.43, maxLat: 42.47, minLng: -81.9, maxLng: -81.85, name: "Ridgetown, ON" },
  rockwood: { minLat: 43.62, maxLat: 43.66, minLng: -80.13, maxLng: -80.08, name: "Rockwood, ON" },
  rodney: { minLat: 42.57, maxLat: 42.61, minLng: -81.67, maxLng: -81.62, name: "Rodney, ON" },
  seaforth: { minLat: 43.55, maxLat: 43.59, minLng: -81.4, maxLng: -81.35, name: "Seaforth, ON" },
  shelburne: { minLat: 44.07, maxLat: 44.11, minLng: -80.22, maxLng: -80.17, name: "Shelburne, ON" },
  simcoe: { minLat: 42.83, maxLat: 42.87, minLng: -80.32, maxLng: -80.27, name: "Simcoe, ON" },
  sioux: { minLat: 50.1, maxLat: 50.14, minLng: -91.92, maxLng: -91.87, name: "Sioux Lookout, ON" },
  smooth: { minLat: 48.72, maxLat: 48.76, minLng: -81.62, maxLng: -81.57, name: "Smooth Rock Falls, ON" },
  southampton: { minLat: 44.5, maxLat: 44.54, minLng: -81.38, maxLng: -81.33, name: "Southampton, ON" },
  stgeorge: { minLat: 43.25, maxLat: 43.29, minLng: -80.25, maxLng: -80.2, name: "St. George, ON" },
  stmarys: { minLat: 43.25, maxLat: 43.29, minLng: -81.15, maxLng: -81.1, name: "St. Marys, ON" },
  stthomas: { minLat: 42.77, maxLat: 42.81, minLng: -81.2, maxLng: -81.15, name: "St. Thomas, ON" },
  stirlingon: { minLat: 44.3, maxLat: 44.34, minLng: -77.55, maxLng: -77.5, name: "Stirling, ON" },
  stouffville: { minLat: 43.97, maxLat: 44.01, minLng: -79.27, maxLng: -79.22, name: "Stouffville, ON" },
  stratford: { minLat: 46.2, maxLat: 46.24, minLng: -63.12, maxLng: -63.08, name: "Stratford, PE" },
  strathroy: { minLat: 42.95, maxLat: 42.99, minLng: -81.62, maxLng: -81.57, name: "Strathroy, ON" },
  sturgeonfalls: { minLat: 46.35, maxLat: 46.39, minLng: -79.95, maxLng: -79.9, name: "Sturgeon Falls, ON" },
  sundridge: { minLat: 45.75, maxLat: 45.79, minLng: -79.4, maxLng: -79.35, name: "Sundridge, ON" },
  tavistock: { minLat: 43.32, maxLat: 43.36, minLng: -80.85, maxLng: -80.8, name: "Tavistock, ON" },
  tecumseth: { minLat: 44.08, maxLat: 44.12, minLng: -79.77, maxLng: -79.72, name: "New Tecumseth, ON" },
  terracehon: { minLat: 50.4, maxLat: 50.44, minLng: -88.95, maxLng: -88.9, name: "Terrace Bay, ON" },
  thessalon: { minLat: 46.25, maxLat: 46.29, minLng: -83.57, maxLng: -83.52, name: "Thessalon, ON" },
  thornbury: { minLat: 44.55, maxLat: 44.59, minLng: -80.45, maxLng: -80.4, name: "Thornbury, ON" },
  thorndale: { minLat: 43.12, maxLat: 43.16, minLng: -81.13, maxLng: -81.08, name: "Thorndale, ON" },
  thorold: { minLat: 43.1, maxLat: 43.14, minLng: -79.22, maxLng: -79.17, name: "Thorold, ON" },
  tilbury: { minLat: 42.25, maxLat: 42.29, minLng: -82.45, maxLng: -82.4, name: "Tilbury, ON" },
  tillsonburg: { minLat: 42.85, maxLat: 42.89, minLng: -80.73, maxLng: -80.68, name: "Tillsonburg, ON" },
  tobermory: { minLat: 45.25, maxLat: 45.29, minLng: -81.68, maxLng: -81.63, name: "Tobermory, ON" },
  tottenham: { minLat: 44.02, maxLat: 44.06, minLng: -79.82, maxLng: -79.77, name: "Tottenham, ON" },
  tweed: { minLat: 44.47, maxLat: 44.51, minLng: -77.32, maxLng: -77.27, name: "Tweed, ON" },
  uxbridge: { minLat: 44.1, maxLat: 44.14, minLng: -79.15, maxLng: -79.1, name: "Uxbridge, ON" },
  vankleekhill: { minLat: 45.52, maxLat: 45.56, minLng: -74.67, maxLng: -74.62, name: "Vankleek Hill, ON" },
  wallaceburg: { minLat: 42.58, maxLat: 42.62, minLng: -82.42, maxLng: -82.37, name: "Wallaceburg, ON" },
  warkworthon: { minLat: 44.2, maxLat: 44.24, minLng: -77.9, maxLng: -77.85, name: "Warkworth, ON" },
  waubaushene: { minLat: 44.75, maxLat: 44.79, minLng: -79.72, maxLng: -79.67, name: "Waubaushene, ON" },
  wawa: { minLat: 47.92, maxLat: 47.96, minLng: -84.78, maxLng: -84.73, name: "Wawa, ON" },
  welland: { minLat: 42.97, maxLat: 43.01, minLng: -79.27, maxLng: -79.22, name: "Welland, ON" },
  wellesley: { minLat: 43.47, maxLat: 43.51, minLng: -80.73, maxLng: -80.68, name: "Wellesley, ON" },
  wellington: { minLat: -41.3, maxLat: -41.2, minLng: 174.7, maxLng: 174.8, name: "Wellington, New Zealand" },
  westlorne: { minLat: 42.65, maxLat: 42.69, minLng: -81.6, maxLng: -81.55, name: "West Lorne, ON" },
  westport: { minLat: 44.67, maxLat: 44.71, minLng: -76.42, maxLng: -76.37, name: "Westport, ON" },

  whiteriveront: { minLat: 48.58, maxLat: 48.62, minLng: -85.32, maxLng: -85.27, name: "White River, ON" },
  wiarton: { minLat: 44.73, maxLat: 44.77, minLng: -81.15, maxLng: -81.1, name: "Wiarton, ON" },
  winchester: { minLat: 45.07, maxLat: 45.11, minLng: -75.38, maxLng: -75.33, name: "Winchester, ON" },
  wingham: { minLat: 43.88, maxLat: 43.92, minLng: -81.32, maxLng: -81.27, name: "Wingham, ON" },
  woodbridge: { minLat: 43.78, maxLat: 43.82, minLng: -79.6, maxLng: -79.55, name: "Woodbridge, ON" },
  woodstock: { minLat: 46.12, maxLat: 46.17, minLng: -67.6, maxLng: -67.55, name: "Woodstock, NB" },
  zurich: { minLat: 47.3, maxLat: 47.4, minLng: 8.5, maxLng: 8.6, name: "Zürich, Switzerland" },

  // Quebec Cities
  montreal: { minLat: 45.3, maxLat: 45.7, minLng: -73.9, maxLng: -73.4, name: "Montreal, QC" },
  quebeccity: { minLat: 46.7, maxLat: 47.0, minLng: -71.4, maxLng: -71.1, name: "Quebec City, QC" },
  laval: { minLat: 45.5, maxLat: 45.7, minLng: -73.8, maxLng: -73.6, name: "Laval, QC" },
  gatineau: { minLat: 45.4, maxLat: 45.5, minLng: -75.8, maxLng: -75.6, name: "Gatineau, QC" },
  longueuil: { minLat: 45.5, maxLat: 45.6, minLng: -73.6, maxLng: -73.4, name: "Longueuil, QC" },
  sherbrooke: { minLat: 45.3, maxLat: 45.5, minLng: -72.0, maxLng: -71.8, name: "Sherbrooke, QC" },
  levis: { minLat: 46.7, maxLat: 46.9, minLng: -71.3, maxLng: -71.1, name: "Levis, QC" },
  troisrivieres: { minLat: 46.3, maxLat: 46.4, minLng: -72.6, maxLng: -72.5, name: "Trois-Rivieres, QC" },
  terrebonne: { minLat: 45.6, maxLat: 45.8, minLng: -73.7, maxLng: -73.6, name: "Terrebonne, QC" },
  saguenay: { minLat: 48.3, maxLat: 48.5, minLng: -71.2, maxLng: -71.0, name: "Saguenay, QC" },
  repentigny: { minLat: 45.7, maxLat: 45.8, minLng: -73.5, maxLng: -73.4, name: "Repentigny, QC" },
  brossard: { minLat: 45.4, maxLat: 45.5, minLng: -73.5, maxLng: -73.4, name: "Brossard, QC" },
  drummondville: { minLat: 45.8, maxLat: 45.9, minLng: -72.5, maxLng: -72.4, name: "Drummondville, QC" },
  saintjean: { minLat: 45.2, maxLat: 45.4, minLng: -73.4, maxLng: -73.2, name: "Saint-Jean-sur-Richelieu, QC" },
  granby: { minLat: 45.3, maxLat: 45.5, minLng: -72.8, maxLng: -72.6, name: "Granby, QC" },

  // Quebec Small Towns
  rimouski: { minLat: 48.42, maxLat: 48.48, minLng: -68.55, maxLng: -68.48, name: "Rimouski, QC" },
  riviereduloup: { minLat: 47.82, maxLat: 47.87, minLng: -69.58, maxLng: -69.52, name: "Riviere-du-Loup, QC" },
  baiecomeau: { minLat: 49.2, maxLat: 49.25, minLng: -68.18, maxLng: -68.12, name: "Baie-Comeau, QC" },
  septiles: { minLat: 50.2, maxLat: 50.25, minLng: -66.42, maxLng: -66.35, name: "Sept-Iles, QC" },
  gaspe: { minLat: 48.82, maxLat: 48.88, minLng: -64.5, maxLng: -64.42, name: "Gaspe, QC" },
  matane: { minLat: 48.83, maxLat: 48.87, minLng: -67.55, maxLng: -67.5, name: "Matane, QC" },
  montmagny: { minLat: 46.95, maxLat: 47.0, minLng: -70.58, maxLng: -70.52, name: "Montmagny, QC" },
  thetford: { minLat: 46.08, maxLat: 46.12, minLng: -71.32, maxLng: -71.28, name: "Thetford Mines, QC" },
  victoriaville: { minLat: 46.05, maxLat: 46.1, minLng: -71.98, maxLng: -71.92, name: "Victoriaville, QC" },
  magog: { minLat: 45.25, maxLat: 45.3, minLng: -72.18, maxLng: -72.12, name: "Magog, QC" },
  cowansville: { minLat: 45.18, maxLat: 45.22, minLng: -72.78, maxLng: -72.72, name: "Cowansville, QC" },
  joliette: { minLat: 46.0, maxLat: 46.05, minLng: -73.48, maxLng: -73.42, name: "Joliette, QC" },
  stjerome: { minLat: 45.77, maxLat: 45.82, minLng: -74.0, maxLng: -73.95, name: "Saint-Jerome, QC" },
  sthydcinthe: { minLat: 45.6, maxLat: 45.65, minLng: -72.98, maxLng: -72.92, name: "Saint-Hyacinthe, QC" },
  sorel: { minLat: 46.03, maxLat: 46.08, minLng: -73.15, maxLng: -73.1, name: "Sorel-Tracy, QC" },
  valleyfield: { minLat: 45.23, maxLat: 45.28, minLng: -74.15, maxLng: -74.08, name: "Salaberry-de-Valleyfield, QC" },
  amos: { minLat: 48.55, maxLat: 48.6, minLng: -78.15, maxLng: -78.1, name: "Amos, QC" },
  valdor: { minLat: 48.1, maxLat: 48.15, minLng: -77.82, maxLng: -77.75, name: "Val-d'Or, QC" },
  rouyn: { minLat: 48.22, maxLat: 48.28, minLng: -79.05, maxLng: -78.98, name: "Rouyn-Noranda, QC" },
  lacmegantic: { minLat: 45.55, maxLat: 45.6, minLng: -70.9, maxLng: -70.85, name: "Lac-Megantic, QC" },

  // Quebec Additional Small Towns (200+)
  actonvale: { minLat: 45.63, maxLat: 45.67, minLng: -72.58, maxLng: -72.53, name: "Acton Vale, QC" },
  alma: { minLat: 48.53, maxLat: 48.57, minLng: -71.68, maxLng: -71.63, name: "Alma, QC" },
  amqui: { minLat: 48.45, maxLat: 48.49, minLng: -67.45, maxLng: -67.4, name: "Amqui, QC" },
  asbestos: { minLat: 45.76, maxLat: 45.8, minLng: -71.95, maxLng: -71.9, name: "Asbestos, QC" },
  beauceville: { minLat: 46.2, maxLat: 46.24, minLng: -70.78, maxLng: -70.73, name: "Beauceville, QC" },
  beauharnoiss: { minLat: 45.3, maxLat: 45.34, minLng: -73.88, maxLng: -73.83, name: "Beauharnois, QC" },
  beaumont: { minLat: 53.35, maxLat: 53.39, minLng: -113.45, maxLng: -113.4, name: "Beaumont, AB" },
  beaupre: { minLat: 47.03, maxLat: 47.07, minLng: -70.92, maxLng: -70.87, name: "Beaupre, QC" },
  bedford: { minLat: 45.1, maxLat: 45.14, minLng: -72.98, maxLng: -72.93, name: "Bedford, QC" },
  beloeil: { minLat: 45.55, maxLat: 45.59, minLng: -73.22, maxLng: -73.17, name: "Beloeil, QC" },
  berthierville: { minLat: 46.08, maxLat: 46.12, minLng: -73.2, maxLng: -73.15, name: "Berthierville, QC" },
  blacklake: { minLat: 46.03, maxLat: 46.07, minLng: -71.35, maxLng: -71.3, name: "Black Lake, QC" },
  blainville: { minLat: 45.67, maxLat: 45.71, minLng: -73.9, maxLng: -73.85, name: "Blainville, QC" },
  boisbriand: { minLat: 45.6, maxLat: 45.64, minLng: -73.85, maxLng: -73.8, name: "Boisbriand, QC" },
  bromont: { minLat: 45.3, maxLat: 45.34, minLng: -72.68, maxLng: -72.63, name: "Bromont, QC" },
  buckingham: { minLat: 45.58, maxLat: 45.62, minLng: -75.42, maxLng: -75.37, name: "Buckingham, QC" },
  cabano: { minLat: 47.68, maxLat: 47.72, minLng: -68.88, maxLng: -68.83, name: "Cabano, QC" },
  candiac: { minLat: 45.37, maxLat: 45.41, minLng: -73.52, maxLng: -73.47, name: "Candiac, QC" },
  capaux: { minLat: 48.5, maxLat: 48.54, minLng: -64.4, maxLng: -64.35, name: "Cap-aux-Meules, QC" },
  capchat: { minLat: 49.1, maxLat: 49.14, minLng: -66.68, maxLng: -66.63, name: "Cap-Chat, QC" },
  caprouge: { minLat: 46.75, maxLat: 46.79, minLng: -71.35, maxLng: -71.3, name: "Cap-Rouge, QC" },
  causapscal: { minLat: 48.35, maxLat: 48.39, minLng: -67.25, maxLng: -67.2, name: "Causapscal, QC" },
  chambly: { minLat: 45.45, maxLat: 45.49, minLng: -73.3, maxLng: -73.25, name: "Chambly, QC" },
  charlesbourg: { minLat: 46.9, maxLat: 46.94, minLng: -71.28, maxLng: -71.23, name: "Charlesbourg, QC" },
  charlevoix: { minLat: 47.45, maxLat: 47.49, minLng: -70.55, maxLng: -70.5, name: "Baie-Saint-Paul, QC" },
  chateauguay: { minLat: 45.37, maxLat: 45.41, minLng: -73.78, maxLng: -73.73, name: "Chateauguay, QC" },
  chibougamau: { minLat: 49.9, maxLat: 49.94, minLng: -74.38, maxLng: -74.33, name: "Chibougamau, QC" },
  chicoutimi: { minLat: 48.42, maxLat: 48.46, minLng: -71.08, maxLng: -71.03, name: "Chicoutimi, QC" },
  clermont: { minLat: 47.67, maxLat: 47.71, minLng: -70.25, maxLng: -70.2, name: "Clermont, QC" },
  coaticook: { minLat: 45.13, maxLat: 45.17, minLng: -71.82, maxLng: -71.77, name: "Coaticook, QC" },
  contrecoeur: { minLat: 45.85, maxLat: 45.89, minLng: -73.25, maxLng: -73.2, name: "Contrecoeur, QC" },
  danville: { minLat: 45.78, maxLat: 45.82, minLng: -72.02, maxLng: -71.97, name: "Danville, QC" },
  delson: { minLat: 45.37, maxLat: 45.41, minLng: -73.55, maxLng: -73.5, name: "Delson, QC" },
  deuxmontagnes: { minLat: 45.53, maxLat: 45.57, minLng: -73.9, maxLng: -73.85, name: "Deux-Montagnes, QC" },
  disraeli: { minLat: 45.9, maxLat: 45.94, minLng: -71.38, maxLng: -71.33, name: "Disraeli, QC" },
  dolbeau: { minLat: 48.87, maxLat: 48.91, minLng: -72.25, maxLng: -72.2, name: "Dolbeau-Mistassini, QC" },
  donnacona: { minLat: 46.67, maxLat: 46.71, minLng: -71.75, maxLng: -71.7, name: "Donnacona, QC" },
  dorval: { minLat: 45.43, maxLat: 45.47, minLng: -73.77, maxLng: -73.72, name: "Dorval, QC" },
  eastangus: { minLat: 45.48, maxLat: 45.52, minLng: -71.68, maxLng: -71.63, name: "East Angus, QC" },
  eastbroughton: { minLat: 46.18, maxLat: 46.22, minLng: -71.08, maxLng: -71.03, name: "East Broughton, QC" },
  farnham: { minLat: 45.28, maxLat: 45.32, minLng: -72.98, maxLng: -72.93, name: "Farnham, QC" },
  fermont: { minLat: 52.78, maxLat: 52.82, minLng: -67.1, maxLng: -67.05, name: "Fermont, QC" },
  forestville: { minLat: 48.73, maxLat: 48.77, minLng: -69.1, maxLng: -69.05, name: "Forestville, QC" },
  gracefield: { minLat: 46.1, maxLat: 46.14, minLng: -76.05, maxLng: -76.0, name: "Gracefield, QC" },
  grandbymtl: { minLat: 45.38, maxLat: 45.42, minLng: -72.73, maxLng: -72.68, name: "Granby, QC" },
  grandmere: { minLat: 46.62, maxLat: 46.66, minLng: -72.78, maxLng: -72.73, name: "Grand-Mere, QC" },
  hampstead: { minLat: 45.47, maxLat: 45.51, minLng: -73.65, maxLng: -73.6, name: "Hampstead, QC" },
  hauterivequebec: { minLat: 49.2, maxLat: 49.24, minLng: -68.22, maxLng: -68.17, name: "Hauterive, QC" },
  havre: { minLat: 47.5, maxLat: 47.54, minLng: -61.7, maxLng: -61.65, name: "Havre-Saint-Pierre, QC" },
  hull: { minLat: 45.43, maxLat: 45.47, minLng: -75.72, maxLng: -75.67, name: "Hull, QC" },
  huntingdon: { minLat: 45.08, maxLat: 45.12, minLng: -74.18, maxLng: -74.13, name: "Huntingdon, QC" },
  jolietteville: { minLat: 46.02, maxLat: 46.06, minLng: -73.45, maxLng: -73.4, name: "Joliette, QC" },
  jonquiere: { minLat: 48.42, maxLat: 48.46, minLng: -71.25, maxLng: -71.2, name: "Jonquiere, QC" },
  kanesatake: { minLat: 45.48, maxLat: 45.52, minLng: -74.08, maxLng: -74.03, name: "Kanesatake, QC" },
  labaie: { minLat: 48.33, maxLat: 48.37, minLng: -70.88, maxLng: -70.83, name: "La Baie, QC" },
  lachute: { minLat: 45.65, maxLat: 45.69, minLng: -74.35, maxLng: -74.3, name: "Lachute, QC" },
  lacouareau: { minLat: 48.2, maxLat: 48.24, minLng: -77.42, maxLng: -77.37, name: "La Sarre, QC" },
  lamalbaie: { minLat: 47.65, maxLat: 47.69, minLng: -70.18, maxLng: -70.13, name: "La Malbaie, QC" },
  laprairie: { minLat: 45.4, maxLat: 45.44, minLng: -73.52, maxLng: -73.47, name: "La Prairie, QC" },
  lasalle: { minLat: 45.43, maxLat: 45.47, minLng: -73.67, maxLng: -73.62, name: "LaSalle, QC" },
  latuque: { minLat: 47.43, maxLat: 47.47, minLng: -72.8, maxLng: -72.75, name: "La Tuque, QC" },
  lauzon: { minLat: 46.8, maxLat: 46.84, minLng: -71.15, maxLng: -71.1, name: "Lauzon, QC" },
  lebel: { minLat: 49.03, maxLat: 49.07, minLng: -76.98, maxLng: -76.93, name: "Lebel-sur-Quevillon, QC" },
  lennoxville: { minLat: 45.37, maxLat: 45.41, minLng: -71.88, maxLng: -71.83, name: "Lennoxville, QC" },
  loretteville: { minLat: 46.87, maxLat: 46.91, minLng: -71.38, maxLng: -71.33, name: "Loretteville, QC" },
  louiseville: { minLat: 46.25, maxLat: 46.29, minLng: -72.95, maxLng: -72.9, name: "Louiseville, QC" },
  macamic: { minLat: 48.75, maxLat: 48.79, minLng: -79.0, maxLng: -78.95, name: "Macamic, QC" },
  maniwaki: { minLat: 46.38, maxLat: 46.42, minLng: -75.98, maxLng: -75.93, name: "Maniwaki, QC" },
  marieville: { minLat: 45.43, maxLat: 45.47, minLng: -73.18, maxLng: -73.13, name: "Marieville, QC" },
  maskinonge: { minLat: 46.22, maxLat: 46.26, minLng: -73.02, maxLng: -72.97, name: "Maskinonge, QC" },
  matagami: { minLat: 49.75, maxLat: 49.79, minLng: -77.65, maxLng: -77.6, name: "Matagami, QC" },
  matapedia: { minLat: 48.08, maxLat: 48.12, minLng: -67.12, maxLng: -67.07, name: "Matapedia, QC" },
  mercier: { minLat: 45.32, maxLat: 45.36, minLng: -73.77, maxLng: -73.72, name: "Mercier, QC" },
  mirabel: { minLat: 45.67, maxLat: 45.71, minLng: -74.02, maxLng: -73.97, name: "Mirabel, QC" },
  montjoli: { minLat: 48.58, maxLat: 48.62, minLng: -68.2, maxLng: -68.15, name: "Mont-Joli, QC" },
  montlaurier: { minLat: 46.55, maxLat: 46.59, minLng: -75.52, maxLng: -75.47, name: "Mont-Laurier, QC" },
  montrealest: { minLat: 45.63, maxLat: 45.67, minLng: -73.52, maxLng: -73.47, name: "Montreal-Est, QC" },
  montrealnord: { minLat: 45.6, maxLat: 45.64, minLng: -73.62, maxLng: -73.57, name: "Montreal-Nord, QC" },
  monttremblant: { minLat: 46.12, maxLat: 46.16, minLng: -74.6, maxLng: -74.55, name: "Mont-Tremblant, QC" },
  murdochville: { minLat: 48.95, maxLat: 48.99, minLng: -65.52, maxLng: -65.47, name: "Murdochville, QC" },
  nicolet: { minLat: 46.22, maxLat: 46.26, minLng: -72.65, maxLng: -72.6, name: "Nicolet, QC" },
  noranda: { minLat: 48.25, maxLat: 48.29, minLng: -79.02, maxLng: -78.97, name: "Rouyn-Noranda, QC" },

  pierrefonds: { minLat: 45.48, maxLat: 45.52, minLng: -73.87, maxLng: -73.82, name: "Pierrefonds, QC" },
  pincourt: { minLat: 45.37, maxLat: 45.41, minLng: -73.98, maxLng: -73.93, name: "Pincourt, QC" },
  plessisville: { minLat: 46.22, maxLat: 46.26, minLng: -71.78, maxLng: -71.73, name: "Plessisville, QC" },
  pointeaux: { minLat: 45.48, maxLat: 45.52, minLng: -73.52, maxLng: -73.47, name: "Pointe-aux-Trembles, QC" },
  pointeclaire: { minLat: 45.43, maxLat: 45.47, minLng: -73.82, maxLng: -73.77, name: "Pointe-Claire, QC" },
  portcartier: { minLat: 50.03, maxLat: 50.07, minLng: -66.88, maxLng: -66.83, name: "Port-Cartier, QC" },
  prevost: { minLat: 45.85, maxLat: 45.89, minLng: -74.08, maxLng: -74.03, name: "Prevost, QC" },
  priceville: { minLat: 48.62, maxLat: 48.66, minLng: -67.6, maxLng: -67.55, name: "Price, QC" },
  princeville: { minLat: 46.17, maxLat: 46.21, minLng: -71.88, maxLng: -71.83, name: "Princeville, QC" },
  rawdon: { minLat: 46.03, maxLat: 46.07, minLng: -73.72, maxLng: -73.67, name: "Rawdon, QC" },
  repentignymtl: { minLat: 45.73, maxLat: 45.77, minLng: -73.48, maxLng: -73.43, name: "Repentigny, QC" },
  richelieu: { minLat: 45.43, maxLat: 45.47, minLng: -73.25, maxLng: -73.2, name: "Richelieu, QC" },
  rigaud: { minLat: 45.47, maxLat: 45.51, minLng: -74.32, maxLng: -74.27, name: "Rigaud, QC" },
  riviereverte: { minLat: 47.45, maxLat: 47.49, minLng: -68.95, maxLng: -68.9, name: "Riviere-du-Loup, QC" },
  roberval: { minLat: 48.52, maxLat: 48.56, minLng: -72.23, maxLng: -72.18, name: "Roberval, QC" },
  rock: { minLat: 45.45, maxLat: 45.49, minLng: -72.52, maxLng: -72.47, name: "Rock Forest, QC" },
  rosemere: { minLat: 45.63, maxLat: 45.67, minLng: -73.82, maxLng: -73.77, name: "Rosemere, QC" },
  rougemont: { minLat: 45.43, maxLat: 45.47, minLng: -73.07, maxLng: -73.02, name: "Rougemont, QC" },
  saintadele: { minLat: 45.95, maxLat: 45.99, minLng: -74.15, maxLng: -74.1, name: "Sainte-Adele, QC" },
  saintagathe: { minLat: 46.03, maxLat: 46.07, minLng: -74.28, maxLng: -74.23, name: "Sainte-Agathe-des-Monts, QC" },
  saintamable: { minLat: 45.65, maxLat: 45.69, minLng: -73.3, maxLng: -73.25, name: "Saint-Amable, QC" },
  saintanne: { minLat: 45.43, maxLat: 45.47, minLng: -73.48, maxLng: -73.43, name: "Sainte-Anne-des-Plaines, QC" },
  saintaugustin: { minLat: 46.72, maxLat: 46.76, minLng: -71.48, maxLng: -71.43, name: "Saint-Augustin-de-Desmaures, QC" },
  saintbruno: { minLat: 45.53, maxLat: 45.57, minLng: -73.37, maxLng: -73.32, name: "Saint-Bruno-de-Montarville, QC" },
  saintcesaire: { minLat: 45.4, maxLat: 45.44, minLng: -72.95, maxLng: -72.9, name: "Saint-Cesaire, QC" },
  saintcharles: { minLat: 46.05, maxLat: 46.09, minLng: -73.1, maxLng: -73.05, name: "Saint-Charles-Borromee, QC" },
  saintconstant: { minLat: 45.37, maxLat: 45.41, minLng: -73.58, maxLng: -73.53, name: "Saint-Constant, QC" },
  sainteustache: { minLat: 45.55, maxLat: 45.59, minLng: -73.92, maxLng: -73.87, name: "Saint-Eustache, QC" },
  saintfelicien: { minLat: 48.65, maxLat: 48.69, minLng: -72.45, maxLng: -72.4, name: "Saint-Felicien, QC" },
  saintfoy: { minLat: 46.77, maxLat: 46.81, minLng: -71.3, maxLng: -71.25, name: "Sainte-Foy, QC" },
  saintgeorges: { minLat: 46.12, maxLat: 46.16, minLng: -70.68, maxLng: -70.63, name: "Saint-Georges, QC" },
  sainthubert: { minLat: 45.48, maxLat: 45.52, minLng: -73.42, maxLng: -73.37, name: "Saint-Hubert, QC" },
  saintjacques: { minLat: 45.9, maxLat: 45.94, minLng: -73.57, maxLng: -73.52, name: "Saint-Jacques, QC" },
  saintjoseph: { minLat: 46.3, maxLat: 46.34, minLng: -70.88, maxLng: -70.83, name: "Saint-Joseph-de-Beauce, QC" },
  saintlaurent: { minLat: 45.5, maxLat: 45.54, minLng: -73.67, maxLng: -73.62, name: "Saint-Laurent, QC" },
  saintlazare: { minLat: 45.38, maxLat: 45.42, minLng: -74.15, maxLng: -74.1, name: "Saint-Lazare, QC" },
  saintleonard: { minLat: 45.58, maxLat: 45.62, minLng: -73.6, maxLng: -73.55, name: "Saint-Leonard, QC" },
  saintmarie: { minLat: 46.42, maxLat: 46.46, minLng: -71.0, maxLng: -70.95, name: "Sainte-Marie, QC" },
  saintnicolas: { minLat: 46.68, maxLat: 46.72, minLng: -71.38, maxLng: -71.33, name: "Saint-Nicolas, QC" },
  saintprime: { minLat: 48.58, maxLat: 48.62, minLng: -72.35, maxLng: -72.3, name: "Saint-Prime, QC" },
  saintraymond: { minLat: 46.9, maxLat: 46.94, minLng: -71.85, maxLng: -71.8, name: "Saint-Raymond, QC" },
  saintremibronme: { minLat: 45.25, maxLat: 45.29, minLng: -73.63, maxLng: -73.58, name: "Saint-Remi, QC" },
  saintromuald: { minLat: 46.75, maxLat: 46.79, minLng: -71.25, maxLng: -71.2, name: "Saint-Romuald, QC" },
  saintsauveur: { minLat: 45.88, maxLat: 45.92, minLng: -74.18, maxLng: -74.13, name: "Saint-Sauveur, QC" },
  saintethecle: { minLat: 46.82, maxLat: 46.86, minLng: -72.52, maxLng: -72.47, name: "Sainte-Thecle, QC" },
  saintetherese: { minLat: 45.63, maxLat: 45.67, minLng: -73.85, maxLng: -73.8, name: "Sainte-Therese, QC" },
  saintetit: { minLat: 46.43, maxLat: 46.47, minLng: -72.55, maxLng: -72.5, name: "Saint-Tite, QC" },
  scot: { minLat: 45.52, maxLat: 45.56, minLng: -70.52, maxLng: -70.47, name: "Scotstown, QC" },
  senneterre: { minLat: 48.38, maxLat: 48.42, minLng: -77.25, maxLng: -77.2, name: "Senneterre, QC" },
  shawinigan: { minLat: 46.55, maxLat: 46.59, minLng: -72.75, maxLng: -72.7, name: "Shawinigan, QC" },
  shawville: { minLat: 45.6, maxLat: 45.64, minLng: -76.52, maxLng: -76.47, name: "Shawville, QC" },
  stanstead: { minLat: 45.02, maxLat: 45.06, minLng: -72.1, maxLng: -72.05, name: "Stanstead, QC" },
  stoneham: { minLat: 47.02, maxLat: 47.06, minLng: -71.38, maxLng: -71.33, name: "Stoneham-et-Tewkesbury, QC" },
  stbasile: { minLat: 45.58, maxLat: 45.62, minLng: -73.52, maxLng: -73.47, name: "Saint-Basile-le-Grand, QC" },
  sutton: { minLat: 45.1, maxLat: 45.14, minLng: -72.62, maxLng: -72.57, name: "Sutton, QC" },
  tadoussac: { minLat: 48.13, maxLat: 48.17, minLng: -69.73, maxLng: -69.68, name: "Tadoussac, QC" },
  temiscaming: { minLat: 46.72, maxLat: 46.76, minLng: -79.1, maxLng: -79.05, name: "Temiscaming, QC" },
  thurso: { minLat: 45.58, maxLat: 45.62, minLng: -75.25, maxLng: -75.2, name: "Thurso, QC" },
  tracy: { minLat: 46.02, maxLat: 46.06, minLng: -73.15, maxLng: -73.1, name: "Tracy, QC" },
  varennes: { minLat: 45.68, maxLat: 45.72, minLng: -73.45, maxLng: -73.4, name: "Varennes, QC" },
  vaudreuil: { minLat: 45.4, maxLat: 45.44, minLng: -74.05, maxLng: -74.0, name: "Vaudreuil-Dorion, QC" },
  verdun: { minLat: 45.45, maxLat: 45.49, minLng: -73.57, maxLng: -73.52, name: "Verdun, QC" },
  victoriavilleville: { minLat: 46.05, maxLat: 46.09, minLng: -71.95, maxLng: -71.9, name: "Victoriaville, QC" },
  villemarieqc: { minLat: 47.33, maxLat: 47.37, minLng: -79.45, maxLng: -79.4, name: "Ville-Marie, QC" },
  warwick: { minLat: 45.95, maxLat: 45.99, minLng: -71.98, maxLng: -71.93, name: "Warwick, QC" },

  westmount: { minLat: 45.48, maxLat: 45.52, minLng: -73.6, maxLng: -73.55, name: "Westmount, QC" },


  // Alberta Cities
  calgary: { minLat: 50.8, maxLat: 51.3, minLng: -114.3, maxLng: -113.8, name: "Calgary, AB" },
  edmonton: { minLat: 53.3, maxLat: 53.8, minLng: -113.8, maxLng: -113.2, name: "Edmonton, AB" },
  reddeer: { minLat: 52.2, maxLat: 52.3, minLng: -113.9, maxLng: -113.7, name: "Red Deer, AB" },
  lethbridge: { minLat: 49.6, maxLat: 49.8, minLng: -112.9, maxLng: -112.7, name: "Lethbridge, AB" },
  medicinehat: { minLat: 50.0, maxLat: 50.1, minLng: -110.8, maxLng: -110.6, name: "Medicine Hat, AB" },
  fortmcmurray: { minLat: 56.7, maxLat: 56.8, minLng: -111.5, maxLng: -111.3, name: "Fort McMurray, AB" },
  grandeprairie: { minLat: 55.1, maxLat: 55.2, minLng: -118.9, maxLng: -118.7, name: "Grande Prairie, AB" },
  airdrie: { minLat: 51.2, maxLat: 51.4, minLng: -114.1, maxLng: -113.9, name: "Airdrie, AB" },
  sprucegrove: { minLat: 53.5, maxLat: 53.6, minLng: -113.9, maxLng: -113.8, name: "Spruce Grove, AB" },
  okotoks: { minLat: 50.7, maxLat: 50.8, minLng: -114.0, maxLng: -113.9, name: "Okotoks, AB" },
  leduc: { minLat: 53.25, maxLat: 53.28, minLng: -113.58, maxLng: -113.53, name: "Leduc, AB" },
  camrose: { minLat: 53.0, maxLat: 53.03, minLng: -112.85, maxLng: -112.8, name: "Camrose, AB" },
  wetaskiwin: { minLat: 52.95, maxLat: 52.98, minLng: -113.4, maxLng: -113.35, name: "Wetaskiwin, AB" },
  lacombe: { minLat: 52.46, maxLat: 52.49, minLng: -113.75, maxLng: -113.7, name: "Lacombe, AB" },
  brooks: { minLat: 50.56, maxLat: 50.59, minLng: -111.92, maxLng: -111.87, name: "Brooks, AB" },


  banff: { minLat: 51.17, maxLat: 51.2, minLng: -115.58, maxLng: -115.53, name: "Banff, AB" },
  jasper: { minLat: 52.87, maxLat: 52.9, minLng: -118.1, maxLng: -118.05, name: "Jasper, AB" },
  coldlake: { minLat: 54.45, maxLat: 54.48, minLng: -110.22, maxLng: -110.17, name: "Cold Lake, AB" },
  stettler: { minLat: 52.31, maxLat: 52.34, minLng: -112.73, maxLng: -112.68, name: "Stettler, AB" },
  highriver: { minLat: 50.57, maxLat: 50.6, minLng: -113.88, maxLng: -113.83, name: "High River, AB" },
  drumheller: { minLat: 51.45, maxLat: 51.48, minLng: -112.72, maxLng: -112.67, name: "Drumheller, AB" },
  peacriver: { minLat: 56.22, maxLat: 56.25, minLng: -117.3, maxLng: -117.25, name: "Peace River, AB" },

  // Alberta Additional Small Towns (120+)
  athabasca: { minLat: 54.72, maxLat: 54.76, minLng: -113.32, maxLng: -113.27, name: "Athabasca, AB" },
  barrhead: { minLat: 54.12, maxLat: 54.16, minLng: -114.42, maxLng: -114.37, name: "Barrhead, AB" },
  beaverlodge: { minLat: 55.2, maxLat: 55.24, minLng: -119.45, maxLng: -119.4, name: "Beaverlodge, AB" },

  blackfalds: { minLat: 52.38, maxLat: 52.42, minLng: -113.8, maxLng: -113.75, name: "Blackfalds, AB" },
  blackdiamond: { minLat: 50.68, maxLat: 50.72, minLng: -114.25, maxLng: -114.2, name: "Black Diamond, AB" },
  bonaccord: { minLat: 53.82, maxLat: 53.86, minLng: -113.42, maxLng: -113.37, name: "Bon Accord, AB" },
  bonnyville: { minLat: 54.25, maxLat: 54.29, minLng: -110.75, maxLng: -110.7, name: "Bonnyville, AB" },
  bowisland: { minLat: 49.87, maxLat: 49.91, minLng: -111.38, maxLng: -111.33, name: "Bow Island, AB" },
  calmar: { minLat: 53.26, maxLat: 53.3, minLng: -113.82, maxLng: -113.77, name: "Calmar, AB" },
  cardston: { minLat: 49.18, maxLat: 49.22, minLng: -113.32, maxLng: -113.27, name: "Cardston, AB" },
  carstairs: { minLat: 51.55, maxLat: 51.59, minLng: -114.12, maxLng: -114.07, name: "Carstairs, AB" },
  castor: { minLat: 52.22, maxLat: 52.26, minLng: -111.92, maxLng: -111.87, name: "Castor, AB" },
  chestermere: { minLat: 51.02, maxLat: 51.06, minLng: -113.82, maxLng: -113.77, name: "Chestermere, AB" },
  claresholm: { minLat: 50.02, maxLat: 50.06, minLng: -113.62, maxLng: -113.57, name: "Claresholm, AB" },
  coaldale: { minLat: 49.72, maxLat: 49.76, minLng: -112.62, maxLng: -112.57, name: "Coaldale, AB" },
  coalhurst: { minLat: 49.72, maxLat: 49.76, minLng: -112.95, maxLng: -112.9, name: "Coalhurst, AB" },
  consort: { minLat: 52.02, maxLat: 52.06, minLng: -110.8, maxLng: -110.75, name: "Consort, AB" },
  coronation: { minLat: 52.07, maxLat: 52.11, minLng: -111.45, maxLng: -111.4, name: "Coronation, AB" },
  crossfield: { minLat: 51.42, maxLat: 51.46, minLng: -114.05, maxLng: -114.0, name: "Crossfield, AB" },
  crowsnest: { minLat: 49.6, maxLat: 49.64, minLng: -114.55, maxLng: -114.5, name: "Crowsnest Pass, AB" },
  daysland: { minLat: 52.85, maxLat: 52.89, minLng: -112.28, maxLng: -112.23, name: "Daysland, AB" },
  devon: { minLat: 53.35, maxLat: 53.39, minLng: -113.75, maxLng: -113.7, name: "Devon, AB" },
  didsbury: { minLat: 51.65, maxLat: 51.69, minLng: -114.15, maxLng: -114.1, name: "Didsbury, AB" },

  edson: { minLat: 53.58, maxLat: 53.62, minLng: -116.45, maxLng: -116.4, name: "Edson, AB" },
  elk: { minLat: 53.9, maxLat: 53.94, minLng: -110.92, maxLng: -110.87, name: "Elk Point, AB" },
  fairview: { minLat: 56.07, maxLat: 56.11, minLng: -118.42, maxLng: -118.37, name: "Fairview, AB" },
  falher: { minLat: 55.73, maxLat: 55.77, minLng: -117.2, maxLng: -117.15, name: "Falher, AB" },
  fortvermilion: { minLat: 58.38, maxLat: 58.42, minLng: -116.05, maxLng: -116.0, name: "Fort Vermilion, AB" },
  fortmacleod: { minLat: 49.72, maxLat: 49.76, minLng: -113.42, maxLng: -113.37, name: "Fort Macleod, AB" },
  fortsask: { minLat: 53.7, maxLat: 53.74, minLng: -113.22, maxLng: -113.17, name: "Fort Saskatchewan, AB" },
  gibbons: { minLat: 53.82, maxLat: 53.86, minLng: -113.32, maxLng: -113.27, name: "Gibbons, AB" },
  glendon: { minLat: 54.27, maxLat: 54.31, minLng: -111.15, maxLng: -111.1, name: "Glendon, AB" },
  grande: { minLat: 53.93, maxLat: 53.97, minLng: -116.62, maxLng: -116.57, name: "Grande Cache, AB" },
  grimshaw: { minLat: 56.18, maxLat: 56.22, minLng: -117.62, maxLng: -117.57, name: "Grimshaw, AB" },
  hanna: { minLat: 51.63, maxLat: 51.67, minLng: -111.92, maxLng: -111.87, name: "Hanna, AB" },
  hardisty: { minLat: 52.67, maxLat: 52.71, minLng: -111.32, maxLng: -111.27, name: "Hardisty, AB" },
  hinton: { minLat: 53.4, maxLat: 53.44, minLng: -117.6, maxLng: -117.55, name: "Hinton, AB" },
  innisfail: { minLat: 52.02, maxLat: 52.06, minLng: -113.95, maxLng: -113.9, name: "Innisfail, AB" },
  innisfree: { minLat: 53.55, maxLat: 53.59, minLng: -111.48, maxLng: -111.43, name: "Innisfree, AB" },
  killam: { minLat: 52.78, maxLat: 52.82, minLng: -111.88, maxLng: -111.83, name: "Killam, AB" },
  laclabiché: { minLat: 54.77, maxLat: 54.81, minLng: -111.97, maxLng: -111.92, name: "Lac La Biche, AB" },
  lamont: { minLat: 53.77, maxLat: 53.81, minLng: -112.82, maxLng: -112.77, name: "Lamont, AB" },
  legal: { minLat: 53.95, maxLat: 53.99, minLng: -113.62, maxLng: -113.57, name: "Legal, AB" },
  lloydab: { minLat: 53.28, maxLat: 53.32, minLng: -110.02, maxLng: -109.97, name: "Lloydminster, AB" },
  magrath: { minLat: 49.42, maxLat: 49.46, minLng: -112.88, maxLng: -112.83, name: "Magrath, AB" },

  mayerthorpe: { minLat: 53.95, maxLat: 53.99, minLng: -115.15, maxLng: -115.1, name: "Mayerthorpe, AB" },
  mclennan: { minLat: 55.72, maxLat: 55.76, minLng: -116.92, maxLng: -116.87, name: "McLennan, AB" },
  milkriver: { minLat: 49.13, maxLat: 49.17, minLng: -112.07, maxLng: -112.02, name: "Milk River, AB" },
  morinville: { minLat: 53.8, maxLat: 53.84, minLng: -113.65, maxLng: -113.6, name: "Morinville, AB" },
  mundare: { minLat: 53.58, maxLat: 53.62, minLng: -112.32, maxLng: -112.27, name: "Mundare, AB" },
  nanton: { minLat: 50.33, maxLat: 50.37, minLng: -113.78, maxLng: -113.73, name: "Nanton, AB" },
  olds: { minLat: 51.78, maxLat: 51.82, minLng: -114.12, maxLng: -114.07, name: "Olds, AB" },
  oyen: { minLat: 51.35, maxLat: 51.39, minLng: -110.48, maxLng: -110.43, name: "Oyen, AB" },
  penhold: { minLat: 52.13, maxLat: 52.17, minLng: -113.88, maxLng: -113.83, name: "Penhold, AB" },
  picturebutte: { minLat: 49.88, maxLat: 49.92, minLng: -112.78, maxLng: -112.73, name: "Picture Butte, AB" },
  pincher: { minLat: 49.48, maxLat: 49.52, minLng: -114.0, maxLng: -113.95, name: "Pincher Creek, AB" },
  ponoka: { minLat: 52.67, maxLat: 52.71, minLng: -113.58, maxLng: -113.53, name: "Ponoka, AB" },
  provost: { minLat: 52.35, maxLat: 52.39, minLng: -110.27, maxLng: -110.22, name: "Provost, AB" },
  rainbow: { minLat: 58.48, maxLat: 58.52, minLng: -119.42, maxLng: -119.37, name: "Rainbow Lake, AB" },
  raymond: { minLat: 49.45, maxLat: 49.49, minLng: -112.65, maxLng: -112.6, name: "Raymond, AB" },
  redcliff: { minLat: 50.07, maxLat: 50.11, minLng: -110.78, maxLng: -110.73, name: "Redcliff, AB" },
  redwater: { minLat: 53.95, maxLat: 53.99, minLng: -113.12, maxLng: -113.07, name: "Redwater, AB" },
  rimbey: { minLat: 52.63, maxLat: 52.67, minLng: -114.25, maxLng: -114.2, name: "Rimbey, AB" },
  rockyford: { minLat: 51.25, maxLat: 51.29, minLng: -113.03, maxLng: -112.98, name: "Rockyford, AB" },
  rockymtn: { minLat: 52.37, maxLat: 52.41, minLng: -114.92, maxLng: -114.87, name: "Rocky Mountain House, AB" },
  sedgewick: { minLat: 52.77, maxLat: 52.81, minLng: -111.7, maxLng: -111.65, name: "Sedgewick, AB" },
  sexsmith: { minLat: 55.35, maxLat: 55.39, minLng: -118.8, maxLng: -118.75, name: "Sexsmith, AB" },
  sherwood: { minLat: 53.55, maxLat: 53.59, minLng: -113.32, maxLng: -113.27, name: "Sherwood Park, AB" },
  slavelake: { minLat: 55.28, maxLat: 55.32, minLng: -114.78, maxLng: -114.73, name: "Slave Lake, AB" },
  smoky: { minLat: 55.72, maxLat: 55.76, minLng: -117.28, maxLng: -117.23, name: "Smoky Lake, AB" },
  spirit: { minLat: 55.78, maxLat: 55.82, minLng: -118.78, maxLng: -118.73, name: "Spirit River, AB" },
  standoff: { minLat: 49.38, maxLat: 49.42, minLng: -113.38, maxLng: -113.33, name: "Stand Off, AB" },
  stavely: { minLat: 50.18, maxLat: 50.22, minLng: -113.68, maxLng: -113.63, name: "Stavely, AB" },
  stirling: { minLat: 49.5, maxLat: 49.54, minLng: -112.58, maxLng: -112.53, name: "Stirling, AB" },
  stoneyplain: { minLat: 53.52, maxLat: 53.56, minLng: -114.0, maxLng: -113.95, name: "Stony Plain, AB" },
  strathmore: { minLat: 51.03, maxLat: 51.07, minLng: -113.4, maxLng: -113.35, name: "Strathmore, AB" },
  sundre: { minLat: 51.8, maxLat: 51.84, minLng: -114.65, maxLng: -114.6, name: "Sundre, AB" },
  swan: { minLat: 52.1, maxLat: 52.14, minLng: -101.27, maxLng: -101.22, name: "Swan River, MB" },
  sylvan: { minLat: 52.32, maxLat: 52.36, minLng: -114.1, maxLng: -114.05, name: "Sylvan Lake, AB" },
  taber: { minLat: 49.78, maxLat: 49.82, minLng: -112.15, maxLng: -112.1, name: "Taber, AB" },
  thorhild: { minLat: 54.02, maxLat: 54.06, minLng: -113.0, maxLng: -112.95, name: "Thorhild, AB" },
  three: { minLat: 51.43, maxLat: 51.47, minLng: -112.22, maxLng: -112.17, name: "Three Hills, AB" },
  tofield: { minLat: 53.37, maxLat: 53.41, minLng: -112.68, maxLng: -112.63, name: "Tofield, AB" },
  trochu: { minLat: 51.82, maxLat: 51.86, minLng: -113.22, maxLng: -113.17, name: "Trochu, AB" },
  turner: { minLat: 50.08, maxLat: 50.12, minLng: -111.75, maxLng: -111.7, name: "Turner Valley, AB" },
  twohills: { minLat: 53.7, maxLat: 53.74, minLng: -111.72, maxLng: -111.67, name: "Two Hills, AB" },
  vegreville: { minLat: 53.48, maxLat: 53.52, minLng: -112.08, maxLng: -112.03, name: "Vegreville, AB" },
  vermilion: { minLat: 53.35, maxLat: 53.39, minLng: -110.87, maxLng: -110.82, name: "Vermilion, AB" },
  viking: { minLat: 53.1, maxLat: 53.14, minLng: -111.78, maxLng: -111.73, name: "Viking, AB" },
  vulcan: { minLat: 50.4, maxLat: 50.44, minLng: -113.27, maxLng: -113.22, name: "Vulcan, AB" },
  wabamun: { minLat: 53.55, maxLat: 53.59, minLng: -114.45, maxLng: -114.4, name: "Wabamun, AB" },
  wainwright: { minLat: 52.83, maxLat: 52.87, minLng: -110.88, maxLng: -110.83, name: "Wainwright, AB" },
  warner: { minLat: 49.33, maxLat: 49.37, minLng: -111.38, maxLng: -111.33, name: "Warner, AB" },
  westlock: { minLat: 54.15, maxLat: 54.19, minLng: -113.87, maxLng: -113.82, name: "Westlock, AB" },
  whitecourt: { minLat: 54.13, maxLat: 54.17, minLng: -115.7, maxLng: -115.65, name: "Whitecourt, AB" },
  willingdon: { minLat: 53.88, maxLat: 53.92, minLng: -112.05, maxLng: -112.0, name: "Willingdon, AB" },
  youngstown: { minLat: 51.52, maxLat: 51.56, minLng: -111.18, maxLng: -111.13, name: "Youngstown, AB" },
  zama: { minLat: 59.02, maxLat: 59.06, minLng: -118.08, maxLng: -118.03, name: "Zama City, AB" },

  // Manitoba Cities
  winnipeg: { minLat: 49.7, maxLat: 50.0, minLng: -97.4, maxLng: -97.0, name: "Winnipeg, MB" },
  brandon: { minLat: 49.8, maxLat: 49.9, minLng: -100.0, maxLng: -99.9, name: "Brandon, MB" },
  steinbach: { minLat: 49.5, maxLat: 49.6, minLng: -96.8, maxLng: -96.6, name: "Steinbach, MB" },
  portagelaprairie: { minLat: 49.95, maxLat: 50.0, minLng: -98.33, maxLng: -98.28, name: "Portage la Prairie, MB" },
  thompson: { minLat: 55.74, maxLat: 55.77, minLng: -97.87, maxLng: -97.82, name: "Thompson, MB" },
  winkler: { minLat: 49.17, maxLat: 49.2, minLng: -97.95, maxLng: -97.9, name: "Winkler, MB" },
  selkirk: { minLat: 50.13, maxLat: 50.16, minLng: -96.89, maxLng: -96.84, name: "Selkirk, MB" },
  morden: { minLat: 49.18, maxLat: 49.21, minLng: -98.12, maxLng: -98.08, name: "Morden, MB" },
  dauphin: { minLat: 51.14, maxLat: 51.17, minLng: -100.07, maxLng: -100.02, name: "Dauphin, MB" },
  thepas: { minLat: 53.82, maxLat: 53.85, minLng: -101.27, maxLng: -101.22, name: "The Pas, MB" },
  flinflonmb: { minLat: 54.76, maxLat: 54.79, minLng: -101.89, maxLng: -101.84, name: "Flin Flon, MB" },

  // Manitoba Additional Small Towns (80+)
  altona: { minLat: 49.1, maxLat: 49.14, minLng: -97.57, maxLng: -97.52, name: "Altona, MB" },
  arborg: { minLat: 50.9, maxLat: 50.94, minLng: -97.22, maxLng: -97.17, name: "Arborg, MB" },
  beausejour: { minLat: 50.05, maxLat: 50.09, minLng: -96.52, maxLng: -96.47, name: "Beausejour, MB" },
  birtle: { minLat: 50.42, maxLat: 50.46, minLng: -101.05, maxLng: -101.0, name: "Birtle, MB" },
  boissevain: { minLat: 49.22, maxLat: 49.26, minLng: -100.07, maxLng: -100.02, name: "Boissevain, MB" },
  carberry: { minLat: 49.85, maxLat: 49.89, minLng: -99.37, maxLng: -99.32, name: "Carberry, MB" },
  carman: { minLat: 49.5, maxLat: 49.54, minLng: -98.02, maxLng: -97.97, name: "Carman, MB" },
  churchill: { minLat: 58.76, maxLat: 58.8, minLng: -94.18, maxLng: -94.13, name: "Churchill, MB" },
  deloraine: { minLat: 49.18, maxLat: 49.22, minLng: -100.5, maxLng: -100.45, name: "Deloraine, MB" },
  elkhorn: { minLat: 49.88, maxLat: 49.92, minLng: -101.27, maxLng: -101.22, name: "Elkhorn, MB" },
  emerson: { minLat: 49.0, maxLat: 49.04, minLng: -97.22, maxLng: -97.17, name: "Emerson, MB" },
  erickson: { minLat: 50.5, maxLat: 50.54, minLng: -99.92, maxLng: -99.87, name: "Erickson, MB" },
  gillam: { minLat: 56.35, maxLat: 56.39, minLng: -94.72, maxLng: -94.67, name: "Gillam, MB" },
  gimli: { minLat: 50.62, maxLat: 50.66, minLng: -97.02, maxLng: -96.97, name: "Gimli, MB" },
  gladstone: { minLat: 50.22, maxLat: 50.26, minLng: -98.98, maxLng: -98.93, name: "Gladstone, MB" },
  glenboro: { minLat: 49.43, maxLat: 49.47, minLng: -99.35, maxLng: -99.3, name: "Glenboro, MB" },
  grandmarais: { minLat: 50.52, maxLat: 50.56, minLng: -96.62, maxLng: -96.57, name: "Grand Marais, MB" },
  grandrapids: { minLat: 53.18, maxLat: 53.22, minLng: -99.3, maxLng: -99.25, name: "Grand Rapids, MB" },
  gretna: { minLat: 49.03, maxLat: 49.07, minLng: -97.57, maxLng: -97.52, name: "Gretna, MB" },
  hamiota: { minLat: 50.2, maxLat: 50.24, minLng: -100.65, maxLng: -100.6, name: "Hamiota, MB" },
  killarney: { minLat: 49.18, maxLat: 49.22, minLng: -99.68, maxLng: -99.63, name: "Killarney, MB" },
  lacdubon: { minLat: 51.05, maxLat: 51.09, minLng: -98.92, maxLng: -98.87, name: "Lac du Bonnet, MB" },
  leafrapids: { minLat: 56.48, maxLat: 56.52, minLng: -99.87, maxLng: -99.82, name: "Leaf Rapids, MB" },
  lynn: { minLat: 56.85, maxLat: 56.89, minLng: -101.05, maxLng: -101.0, name: "Lynn Lake, MB" },
  manitou: { minLat: 49.2, maxLat: 49.24, minLng: -98.52, maxLng: -98.47, name: "Manitou, MB" },
  melita: { minLat: 49.27, maxLat: 49.31, minLng: -100.98, maxLng: -100.93, name: "Melita, MB" },
  minnedosa: { minLat: 50.25, maxLat: 50.29, minLng: -99.85, maxLng: -99.8, name: "Minnedosa, MB" },
  morrisma: { minLat: 49.35, maxLat: 49.39, minLng: -97.37, maxLng: -97.32, name: "Morris, MB" },
  neepawa: { minLat: 50.22, maxLat: 50.26, minLng: -99.48, maxLng: -99.43, name: "Neepawa, MB" },
  niverville: { minLat: 49.6, maxLat: 49.64, minLng: -97.05, maxLng: -97.0, name: "Niverville, MB" },
  oakbluff: { minLat: 49.82, maxLat: 49.86, minLng: -97.32, maxLng: -97.27, name: "Oak Bluff, MB" },
  pilot: { minLat: 49.18, maxLat: 49.22, minLng: -98.92, maxLng: -98.87, name: "Pilot Mound, MB" },
  pinawa: { minLat: 50.15, maxLat: 50.19, minLng: -96.0, maxLng: -95.95, name: "Pinawa, MB" },
  plumpas: { minLat: 53.78, maxLat: 53.82, minLng: -101.35, maxLng: -101.3, name: "The Pas, MB" },
  powerview: { minLat: 50.35, maxLat: 50.39, minLng: -96.08, maxLng: -96.03, name: "Powerview-Pine Falls, MB" },
  rivers: { minLat: 50.03, maxLat: 50.07, minLng: -100.25, maxLng: -100.2, name: "Rivers, MB" },
  riverton: { minLat: 50.97, maxLat: 51.01, minLng: -96.98, maxLng: -96.93, name: "Riverton, MB" },
  roblin: { minLat: 51.22, maxLat: 51.26, minLng: -101.37, maxLng: -101.32, name: "Roblin, MB" },
  rossburn: { minLat: 50.68, maxLat: 50.72, minLng: -100.82, maxLng: -100.77, name: "Rossburn, MB" },
  russell: { minLat: 50.78, maxLat: 50.82, minLng: -101.28, maxLng: -101.23, name: "Russell, MB" },
  shilo: { minLat: 49.83, maxLat: 49.87, minLng: -99.65, maxLng: -99.6, name: "Shilo, MB" },
  snow: { minLat: 56.7, maxLat: 56.74, minLng: -100.02, maxLng: -99.97, name: "Snow Lake, MB" },
  sommerset: { minLat: 49.4, maxLat: 49.44, minLng: -98.72, maxLng: -98.67, name: "Somerset, MB" },
  sourisma: { minLat: 49.62, maxLat: 49.66, minLng: -100.27, maxLng: -100.22, name: "Souris, MB" },
  stanne: { minLat: 49.78, maxLat: 49.82, minLng: -96.65, maxLng: -96.6, name: "Ste. Anne, MB" },
  stclaude: { minLat: 49.57, maxLat: 49.61, minLng: -98.52, maxLng: -98.47, name: "St. Claude, MB" },
  stpierre: { minLat: 49.45, maxLat: 49.49, minLng: -96.97, maxLng: -96.92, name: "St. Pierre-Jolys, MB" },
  stonewall: { minLat: 50.13, maxLat: 50.17, minLng: -97.33, maxLng: -97.28, name: "Stonewall, MB" },

  teulon: { minLat: 50.37, maxLat: 50.41, minLng: -97.27, maxLng: -97.22, name: "Teulon, MB" },
  treherne: { minLat: 49.62, maxLat: 49.66, minLng: -98.72, maxLng: -98.67, name: "Treherne, MB" },
  virden: { minLat: 49.85, maxLat: 49.89, minLng: -100.95, maxLng: -100.9, name: "Virden, MB" },
  wasagaming: { minLat: 50.65, maxLat: 50.69, minLng: -99.95, maxLng: -99.9, name: "Wasagaming, MB" },
  winnipegbeach: { minLat: 50.5, maxLat: 50.54, minLng: -96.98, maxLng: -96.93, name: "Winnipeg Beach, MB" },

  // Saskatchewan Cities
  regina: { minLat: 50.4, maxLat: 50.5, minLng: -104.7, maxLng: -104.5, name: "Regina, SK" },
  saskatoon: { minLat: 52.0, maxLat: 52.2, minLng: -106.7, maxLng: -106.5, name: "Saskatoon, SK" },
  princealbert: { minLat: 53.1, maxLat: 53.3, minLng: -105.9, maxLng: -105.7, name: "Prince Albert, SK" },
  moosejaw: { minLat: 50.3, maxLat: 50.5, minLng: -105.6, maxLng: -105.5, name: "Moose Jaw, SK" },
  swiftcurrent: { minLat: 50.2, maxLat: 50.35, minLng: -107.85, maxLng: -107.7, name: "Swift Current, SK" },
  yorkton: { minLat: 51.2, maxLat: 51.25, minLng: -102.5, maxLng: -102.4, name: "Yorkton, SK" },
  northbattleford: { minLat: 52.75, maxLat: 52.8, minLng: -108.35, maxLng: -108.25, name: "North Battleford, SK" },
  estevan: { minLat: 49.1, maxLat: 49.15, minLng: -103.0, maxLng: -102.9, name: "Estevan, SK" },
  weyburn: { minLat: 49.65, maxLat: 49.7, minLng: -103.9, maxLng: -103.8, name: "Weyburn, SK" },
  lloydminster: { minLat: 53.25, maxLat: 53.3, minLng: -110.05, maxLng: -109.95, name: "Lloydminster, SK" },
  humboldt: { minLat: 52.18, maxLat: 52.22, minLng: -105.15, maxLng: -105.1, name: "Humboldt, SK" },
  melfort: { minLat: 52.85, maxLat: 52.88, minLng: -104.63, maxLng: -104.58, name: "Melfort, SK" },
  martensville: { minLat: 52.28, maxLat: 52.32, minLng: -106.68, maxLng: -106.62, name: "Martensville, SK" },
  warman: { minLat: 52.3, maxLat: 52.35, minLng: -106.6, maxLng: -106.55, name: "Warman, SK" },
  melville: { minLat: 50.9, maxLat: 50.95, minLng: -102.82, maxLng: -102.77, name: "Melville, SK" },
  tisdale: { minLat: 52.83, maxLat: 52.86, minLng: -104.07, maxLng: -104.02, name: "Tisdale, SK" },
  kindersley: { minLat: 51.45, maxLat: 51.5, minLng: -109.2, maxLng: -109.1, name: "Kindersley, SK" },
  meadowlake: { minLat: 54.11, maxLat: 54.14, minLng: -108.45, maxLng: -108.4, name: "Meadow Lake, SK" },
  laronge: { minLat: 55.09, maxLat: 55.12, minLng: -105.32, maxLng: -105.27, name: "La Ronge, SK" },
  nipawin: { minLat: 53.35, maxLat: 53.38, minLng: -104.02, maxLng: -103.98, name: "Nipawin, SK" },
  moosomin: { minLat: 50.12, maxLat: 50.15, minLng: -101.68, maxLng: -101.63, name: "Moosomin, SK" },
  assiniboia: { minLat: 49.62, maxLat: 49.65, minLng: -105.98, maxLng: -105.93, name: "Assiniboia, SK" },
  outlook: { minLat: 51.48, maxLat: 51.51, minLng: -107.07, maxLng: -107.02, name: "Outlook, SK" },
  rosetown: { minLat: 51.55, maxLat: 51.58, minLng: -108.0, maxLng: -107.95, name: "Rosetown, SK" },
  major: { minLat: 51.7, maxLat: 52.0, minLng: -108.3, maxLng: -107.8, name: "Major, SK" },
  biggar: { minLat: 51.9, maxLat: 52.2, minLng: -108.2, maxLng: -107.8, name: "Biggar, SK" },
  unity: { minLat: 52.3, maxLat: 52.6, minLng: -109.4, maxLng: -109.0, name: "Unity, SK" },
  kerrobert: { minLat: 51.8, maxLat: 52.1, minLng: -109.3, maxLng: -108.9, name: "Kerrobert, SK" },
  wilkie: { minLat: 52.25, maxLat: 52.55, minLng: -108.9, maxLng: -108.5, name: "Wilkie, SK" },
  lanigan: { minLat: 51.7, maxLat: 52.0, minLng: -105.2, maxLng: -104.8, name: "Lanigan, SK" },
  watrous: { minLat: 51.5, maxLat: 51.85, minLng: -105.7, maxLng: -105.3, name: "Watrous, SK" },
  davidson: { minLat: 51.1, maxLat: 51.4, minLng: -106.2, maxLng: -105.8, name: "Davidson, SK" },
  craik: { minLat: 50.9, maxLat: 51.2, minLng: -106.0, maxLng: -105.6, name: "Craik, SK" },
  lumsden: { minLat: 50.5, maxLat: 50.8, minLng: -105.0, maxLng: -104.7, name: "Lumsden, SK" },
  whitecity: { minLat: 50.35, maxLat: 50.55, minLng: -104.5, maxLng: -104.2, name: "White City, SK" },
  pilotbutte: { minLat: 50.4, maxLat: 50.6, minLng: -104.55, maxLng: -104.25, name: "Pilot Butte, SK" },
  balgonie: { minLat: 50.4, maxLat: 50.6, minLng: -104.4, maxLng: -104.1, name: "Balgonie, SK" },

  // Saskatchewan Additional Small Towns (100+)
  abernethy: { minLat: 50.62, maxLat: 50.66, minLng: -103.72, maxLng: -103.67, name: "Abernethy, SK" },
  aylsham: { minLat: 53.12, maxLat: 53.16, minLng: -104.42, maxLng: -104.37, name: "Aylsham, SK" },
  balcarres: { minLat: 50.72, maxLat: 50.76, minLng: -103.68, maxLng: -103.63, name: "Balcarres, SK" },
  battlefordsk: { minLat: 52.73, maxLat: 52.77, minLng: -108.32, maxLng: -108.27, name: "Battleford, SK" },
  broadview: { minLat: 50.37, maxLat: 50.41, minLng: -102.6, maxLng: -102.55, name: "Broadview, SK" },
  cabottrail: { minLat: 51.85, maxLat: 51.89, minLng: -108.68, maxLng: -108.63, name: "Cabri, SK" },
  canora: { minLat: 51.62, maxLat: 51.66, minLng: -102.45, maxLng: -102.4, name: "Canora, SK" },
  carnduff: { minLat: 49.17, maxLat: 49.21, minLng: -101.82, maxLng: -101.77, name: "Carnduff, SK" },
  carlyle: { minLat: 49.62, maxLat: 49.66, minLng: -102.28, maxLng: -102.23, name: "Carlyle, SK" },
  churchbridge: { minLat: 51.12, maxLat: 51.16, minLng: -101.72, maxLng: -101.67, name: "Churchbridge, SK" },
  coronach: { minLat: 49.02, maxLat: 49.06, minLng: -105.52, maxLng: -105.47, name: "Coronach, SK" },
  creighton: { minLat: 54.75, maxLat: 54.79, minLng: -101.92, maxLng: -101.87, name: "Creighton, SK" },
  cupar: { minLat: 51.02, maxLat: 51.06, minLng: -104.22, maxLng: -104.17, name: "Cupar, SK" },
  cutknife: { minLat: 52.72, maxLat: 52.76, minLng: -109.05, maxLng: -109.0, name: "Cut Knife, SK" },
  delisle: { minLat: 51.92, maxLat: 51.96, minLng: -107.15, maxLng: -107.1, name: "Delisle, SK" },
  denzil: { minLat: 52.15, maxLat: 52.19, minLng: -109.78, maxLng: -109.73, name: "Denzil, SK" },
  drakesask: { minLat: 51.75, maxLat: 51.79, minLng: -105.58, maxLng: -105.53, name: "Drake, SK" },
  dundurn: { minLat: 51.78, maxLat: 51.82, minLng: -106.55, maxLng: -106.5, name: "Dundurn, SK" },
  eastend: { minLat: 49.52, maxLat: 49.56, minLng: -108.82, maxLng: -108.77, name: "Eastend, SK" },
  elrose: { minLat: 51.28, maxLat: 51.32, minLng: -108.0, maxLng: -107.95, name: "Elrose, SK" },
  eston: { minLat: 51.15, maxLat: 51.19, minLng: -108.75, maxLng: -108.7, name: "Eston, SK" },
  foam: { minLat: 49.38, maxLat: 49.42, minLng: -101.9, maxLng: -101.85, name: "Foam Lake, SK" },
  fortquappelle: { minLat: 50.75, maxLat: 50.79, minLng: -103.82, maxLng: -103.77, name: "Fort Qu'Appelle, SK" },
  grenfell: { minLat: 50.4, maxLat: 50.44, minLng: -102.93, maxLng: -102.88, name: "Grenfell, SK" },
  gull: { minLat: 51.12, maxLat: 51.16, minLng: -105.28, maxLng: -105.23, name: "Gull Lake, SK" },
  hafford: { minLat: 52.68, maxLat: 52.72, minLng: -107.38, maxLng: -107.33, name: "Hafford, SK" },
  hanley: { minLat: 51.63, maxLat: 51.67, minLng: -106.42, maxLng: -106.37, name: "Hanley, SK" },
  herbert: { minLat: 50.42, maxLat: 50.46, minLng: -107.72, maxLng: -107.67, name: "Herbert, SK" },
  hudson: { minLat: 52.85, maxLat: 52.89, minLng: -102.4, maxLng: -102.35, name: "Hudson Bay, SK" },
  imperial: { minLat: 51.35, maxLat: 51.39, minLng: -105.55, maxLng: -105.5, name: "Imperial, SK" },
  indian: { minLat: 50.57, maxLat: 50.61, minLng: -103.68, maxLng: -103.63, name: "Indian Head, SK" },
  ituna: { minLat: 51.18, maxLat: 51.22, minLng: -103.52, maxLng: -103.47, name: "Ituna, SK" },
  kamsack: { minLat: 51.55, maxLat: 51.59, minLng: -101.9, maxLng: -101.85, name: "Kamsack, SK" },
  kelvington: { minLat: 52.15, maxLat: 52.19, minLng: -103.52, maxLng: -103.47, name: "Kelvington, SK" },
  kenaston: { minLat: 51.55, maxLat: 51.59, minLng: -106.15, maxLng: -106.1, name: "Kenaston, SK" },
  kipling: { minLat: 50.1, maxLat: 50.14, minLng: -102.63, maxLng: -102.58, name: "Kipling, SK" },
  kyle: { minLat: 50.77, maxLat: 50.81, minLng: -108.0, maxLng: -107.95, name: "Kyle, SK" },
  langenburg: { minLat: 50.85, maxLat: 50.89, minLng: -101.72, maxLng: -101.67, name: "Langenburg, SK" },
  langham: { minLat: 52.35, maxLat: 52.39, minLng: -106.97, maxLng: -106.92, name: "Langham, SK" },
  leader: { minLat: 50.88, maxLat: 50.92, minLng: -109.52, maxLng: -109.47, name: "Leader, SK" },
  lemberg: { minLat: 50.92, maxLat: 50.96, minLng: -103.22, maxLng: -103.17, name: "Lemberg, SK" },
  loreburn: { minLat: 51.18, maxLat: 51.22, minLng: -106.98, maxLng: -106.93, name: "Loreburn, SK" },
  luseland: { minLat: 52.08, maxLat: 52.12, minLng: -109.42, maxLng: -109.37, name: "Luseland, SK" },
  macklin: { minLat: 52.32, maxLat: 52.36, minLng: -109.95, maxLng: -109.9, name: "Macklin, SK" },
  maidstone: { minLat: 53.1, maxLat: 53.14, minLng: -109.3, maxLng: -109.25, name: "Maidstone, SK" },
  maple: { minLat: 49.87, maxLat: 49.91, minLng: -101.65, maxLng: -101.6, name: "Maple Creek, SK" },
  milestone: { minLat: 49.98, maxLat: 50.02, minLng: -104.62, maxLng: -104.57, name: "Milestone, SK" },
  montmartre: { minLat: 50.25, maxLat: 50.29, minLng: -103.52, maxLng: -103.47, name: "Montmartre, SK" },
  morse: { minLat: 50.52, maxLat: 50.56, minLng: -107.77, maxLng: -107.72, name: "Morse, SK" },
  naicam: { minLat: 52.4, maxLat: 52.44, minLng: -104.52, maxLng: -104.47, name: "Naicam, SK" },
  nokomis: { minLat: 51.52, maxLat: 51.56, minLng: -105.58, maxLng: -105.53, name: "Nokomis, SK" },
  ogema: { minLat: 49.43, maxLat: 49.47, minLng: -105.12, maxLng: -105.07, name: "Ogema, SK" },
  osler: { minLat: 52.35, maxLat: 52.39, minLng: -106.52, maxLng: -106.47, name: "Osler, SK" },
  oxbow: { minLat: 49.22, maxLat: 49.26, minLng: -102.17, maxLng: -102.12, name: "Oxbow, SK" },
  pelly: { minLat: 51.87, maxLat: 51.91, minLng: -101.92, maxLng: -101.87, name: "Pelly, SK" },
  preeceville: { minLat: 51.95, maxLat: 51.99, minLng: -102.68, maxLng: -102.63, name: "Preeceville, SK" },
  quill: { minLat: 51.87, maxLat: 51.91, minLng: -104.25, maxLng: -104.2, name: "Quill Lake, SK" },
  radisson: { minLat: 52.45, maxLat: 52.49, minLng: -107.55, maxLng: -107.5, name: "Radisson, SK" },
  radville: { minLat: 49.52, maxLat: 49.56, minLng: -104.27, maxLng: -104.22, name: "Radville, SK" },
  rocanville: { minLat: 50.45, maxLat: 50.49, minLng: -101.55, maxLng: -101.5, name: "Rocanville, SK" },
  rosthern: { minLat: 52.65, maxLat: 52.69, minLng: -106.35, maxLng: -106.3, name: "Rosthern, SK" },
  saltcoats: { minLat: 51.05, maxLat: 51.09, minLng: -102.12, maxLng: -102.07, name: "Saltcoats, SK" },
  shaunavon: { minLat: 49.65, maxLat: 49.69, minLng: -108.42, maxLng: -108.37, name: "Shaunavon, SK" },
  shellbrook: { minLat: 53.22, maxLat: 53.26, minLng: -106.4, maxLng: -106.35, name: "Shellbrook, SK" },
  southey: { minLat: 51.15, maxLat: 51.19, minLng: -104.98, maxLng: -104.93, name: "Southey, SK" },
  spiritwood: { minLat: 53.42, maxLat: 53.46, minLng: -107.52, maxLng: -107.47, name: "Spiritwood, SK" },
  springside: { minLat: 51.32, maxLat: 51.36, minLng: -102.55, maxLng: -102.5, name: "Springside, SK" },
  sturgis: { minLat: 52.0, maxLat: 52.04, minLng: -102.55, maxLng: -102.5, name: "Sturgis, SK" },
  theodore: { minLat: 51.45, maxLat: 51.49, minLng: -103.18, maxLng: -103.13, name: "Theodore, SK" },
  torquay: { minLat: 49.05, maxLat: 49.09, minLng: -102.38, maxLng: -102.33, name: "Torquay, SK" },
  turtleford: { minLat: 53.45, maxLat: 53.49, minLng: -109.0, maxLng: -108.95, name: "Turtleford, SK" },
  uranium: { minLat: 57.25, maxLat: 57.29, minLng: -107.82, maxLng: -107.77, name: "Uranium City, SK" },
  viscount: { minLat: 52.12, maxLat: 52.16, minLng: -105.85, maxLng: -105.8, name: "Viscount, SK" },
  wadena: { minLat: 51.95, maxLat: 51.99, minLng: -103.8, maxLng: -103.75, name: "Wadena, SK" },
  wakaw: { minLat: 52.65, maxLat: 52.69, minLng: -105.72, maxLng: -105.67, name: "Wakaw, SK" },
  waldheim: { minLat: 52.55, maxLat: 52.59, minLng: -106.62, maxLng: -106.57, name: "Waldheim, SK" },
  watson: { minLat: 52.12, maxLat: 52.16, minLng: -104.75, maxLng: -104.7, name: "Watson, SK" },
  willow: { minLat: 51.87, maxLat: 51.91, minLng: -105.2, maxLng: -105.15, name: "Willow Bunch, SK" },
  wolseley: { minLat: 50.42, maxLat: 50.46, minLng: -103.28, maxLng: -103.23, name: "Wolseley, SK" },
  wynyard: { minLat: 51.77, maxLat: 51.81, minLng: -104.18, maxLng: -104.13, name: "Wynyard, SK" },
  yellowgrass: { minLat: 49.78, maxLat: 49.82, minLng: -104.17, maxLng: -104.12, name: "Yellow Grass, SK" },
  zealandia: { minLat: 51.62, maxLat: 51.66, minLng: -107.25, maxLng: -107.2, name: "Zealandia, SK" },

  // Nova Scotia Cities
  halifax: { minLat: 44.6, maxLat: 44.7, minLng: -63.7, maxLng: -63.5, name: "Halifax, NS" },
  dartmouth: { minLat: 44.6, maxLat: 44.8, minLng: -63.6, maxLng: -63.5, name: "Dartmouth, NS" },
  sydney: { minLat: 46.1, maxLat: 46.2, minLng: -60.3, maxLng: -60.1, name: "Sydney, NS" },
  truro: { minLat: 45.3, maxLat: 45.4, minLng: -63.4, maxLng: -63.2, name: "Truro, NS" },

  // Nova Scotia Small Towns
  newglasgow: { minLat: 45.55, maxLat: 45.6, minLng: -62.68, maxLng: -62.62, name: "New Glasgow, NS" },
  kentville: { minLat: 45.05, maxLat: 45.1, minLng: -64.52, maxLng: -64.48, name: "Kentville, NS" },
  wolfville: { minLat: 45.08, maxLat: 45.1, minLng: -64.38, maxLng: -64.32, name: "Wolfville, NS" },
  bridgewater: { minLat: 44.37, maxLat: 44.42, minLng: -64.55, maxLng: -64.5, name: "Bridgewater, NS" },
  yarmouth: { minLat: 43.82, maxLat: 43.87, minLng: -66.15, maxLng: -66.1, name: "Yarmouth, NS" },
  antigonish: { minLat: 45.6, maxLat: 45.65, minLng: -61.98, maxLng: -61.92, name: "Antigonish, NS" },
  amherst: { minLat: 45.8, maxLat: 45.85, minLng: -64.22, maxLng: -64.18, name: "Amherst, NS" },
  glacebay: { minLat: 46.18, maxLat: 46.22, minLng: -59.98, maxLng: -59.92, name: "Glace Bay, NS" },
  newminas: { minLat: 45.05, maxLat: 45.08, minLng: -64.45, maxLng: -64.4, name: "New Minas, NS" },

  // Nova Scotia Additional Small Towns (40+)
  annapolis: { minLat: 44.73, maxLat: 44.77, minLng: -65.52, maxLng: -65.47, name: "Annapolis Royal, NS" },
  baddeck: { minLat: 46.08, maxLat: 46.12, minLng: -60.77, maxLng: -60.72, name: "Baddeck, NS" },
  bedfordns: { minLat: 44.72, maxLat: 44.76, minLng: -63.68, maxLng: -63.63, name: "Bedford, NS" },
  berwick: { minLat: 45.03, maxLat: 45.07, minLng: -64.75, maxLng: -64.7, name: "Berwick, NS" },
  canningns: { minLat: 45.15, maxLat: 45.19, minLng: -64.38, maxLng: -64.33, name: "Canning, NS" },
  canso: { minLat: 45.32, maxLat: 45.36, minLng: -61.02, maxLng: -60.97, name: "Canso, NS" },
  chesterns: { minLat: 44.52, maxLat: 44.56, minLng: -64.25, maxLng: -64.2, name: "Chester, NS" },
  clarkes: { minLat: 44.98, maxLat: 45.02, minLng: -63.87, maxLng: -63.82, name: "Clarkes Harbour, NS" },
  digby: { minLat: 44.62, maxLat: 44.66, minLng: -65.77, maxLng: -65.72, name: "Digby, NS" },
  dominionnb: { minLat: 46.15, maxLat: 46.19, minLng: -59.92, maxLng: -59.87, name: "Dominion, NS" },

  ingonish: { minLat: 46.63, maxLat: 46.67, minLng: -60.4, maxLng: -60.35, name: "Ingonish, NS" },
  invernessnb: { minLat: 46.2, maxLat: 46.24, minLng: -61.12, maxLng: -61.07, name: "Inverness, NS" },
  liverpool: { minLat: 53.3, maxLat: 53.5, minLng: -3.1, maxLng: -2.9, name: "Liverpool, UK" },
  lockeport: { minLat: 43.7, maxLat: 43.74, minLng: -65.12, maxLng: -65.07, name: "Lockeport, NS" },
  louisbourg: { minLat: 45.9, maxLat: 45.94, minLng: -60.0, maxLng: -59.95, name: "Louisbourg, NS" },
  lunenburg: { minLat: 44.37, maxLat: 44.41, minLng: -64.32, maxLng: -64.27, name: "Lunenburg, NS" },
  mahone: { minLat: 44.45, maxLat: 44.49, minLng: -64.38, maxLng: -64.33, name: "Mahone Bay, NS" },
  middletonnb: { minLat: 44.93, maxLat: 44.97, minLng: -65.08, maxLng: -65.03, name: "Middleton, NS" },
  newwaterford: { minLat: 46.23, maxLat: 46.27, minLng: -60.07, maxLng: -60.02, name: "New Waterford, NS" },
  northsydney: { minLat: 46.2, maxLat: 46.24, minLng: -60.27, maxLng: -60.22, name: "North Sydney, NS" },
  oxfordns: { minLat: 45.72, maxLat: 45.76, minLng: -63.88, maxLng: -63.83, name: "Oxford, NS" },
  parrsboro: { minLat: 45.4, maxLat: 45.44, minLng: -64.35, maxLng: -64.3, name: "Parrsboro, NS" },
  pictou: { minLat: 45.67, maxLat: 45.71, minLng: -62.72, maxLng: -62.67, name: "Pictou, NS" },
  portaud: { minLat: 44.62, maxLat: 44.66, minLng: -65.62, maxLng: -65.57, name: "Port Hawkesbury, NS" },
  pugwash: { minLat: 45.85, maxLat: 45.89, minLng: -63.68, maxLng: -63.63, name: "Pugwash, NS" },

  springhill: { minLat: 45.62, maxLat: 45.66, minLng: -64.07, maxLng: -64.02, name: "Springhill, NS" },
  stellarton: { minLat: 45.55, maxLat: 45.59, minLng: -62.68, maxLng: -62.63, name: "Stellarton, NS" },
  stewiacke: { minLat: 45.13, maxLat: 45.17, minLng: -63.35, maxLng: -63.3, name: "Stewiacke, NS" },
  tantallon: { minLat: 44.68, maxLat: 44.72, minLng: -63.9, maxLng: -63.85, name: "Tantallon, NS" },
  tatamagouche: { minLat: 45.7, maxLat: 45.74, minLng: -63.28, maxLng: -63.23, name: "Tatamagouche, NS" },
  weymouth: { minLat: 44.43, maxLat: 44.47, minLng: -66.02, maxLng: -65.97, name: "Weymouth, NS" },
  westvillens: { minLat: 45.53, maxLat: 45.57, minLng: -62.72, maxLng: -62.67, name: "Westville, NS" },
  whycocomagh: { minLat: 45.97, maxLat: 46.01, minLng: -61.15, maxLng: -61.1, name: "Whycocomagh, NS" },
  windsornb: { minLat: 45.0, maxLat: 45.04, minLng: -64.15, maxLng: -64.1, name: "Windsor, NS" },

  // New Brunswick Cities
  moncton: { minLat: 46.0, maxLat: 46.2, minLng: -64.9, maxLng: -64.7, name: "Moncton, NB" },
  saintjohnnb: { minLat: 45.2, maxLat: 45.3, minLng: -66.1, maxLng: -65.9, name: "Saint John, NB" },
  fredericton: { minLat: 45.9, maxLat: 46.0, minLng: -66.7, maxLng: -66.6, name: "Fredericton, NB" },
  dieppe: { minLat: 46.0, maxLat: 46.1, minLng: -64.8, maxLng: -64.7, name: "Dieppe, NB" },

  // New Brunswick Small Towns
  bathurst: { minLat: 47.6, maxLat: 47.65, minLng: -65.68, maxLng: -65.62, name: "Bathurst, NB" },
  miramichi: { minLat: 47.0, maxLat: 47.05, minLng: -65.52, maxLng: -65.48, name: "Miramichi, NB" },
  campbellton: { minLat: 48.0, maxLat: 48.05, minLng: -66.72, maxLng: -66.65, name: "Campbellton, NB" },
  edmundston: { minLat: 47.35, maxLat: 47.4, minLng: -68.35, maxLng: -68.3, name: "Edmundston, NB" },

  sussex: { minLat: 45.72, maxLat: 45.76, minLng: -65.55, maxLng: -65.5, name: "Sussex, NB" },
  sackville: { minLat: 45.88, maxLat: 45.92, minLng: -64.4, maxLng: -64.35, name: "Sackville, NB" },
  riverview: { minLat: 46.05, maxLat: 46.1, minLng: -64.82, maxLng: -64.78, name: "Riverview, NB" },


  // New Brunswick Additional Small Towns (30+)
  bouctouche: { minLat: 46.45, maxLat: 46.49, minLng: -64.75, maxLng: -64.7, name: "Bouctouche, NB" },
  caraquet: { minLat: 47.78, maxLat: 47.82, minLng: -64.97, maxLng: -64.92, name: "Caraquet, NB" },
  chipman: { minLat: 46.17, maxLat: 46.21, minLng: -65.88, maxLng: -65.83, name: "Chipman, NB" },
  dalhousie: { minLat: 48.05, maxLat: 48.09, minLng: -66.38, maxLng: -66.33, name: "Dalhousie, NB" },
  dorchester: { minLat: 45.9, maxLat: 45.94, minLng: -64.55, maxLng: -64.5, name: "Dorchester, NB" },
  florenceville: { minLat: 46.43, maxLat: 46.47, minLng: -67.62, maxLng: -67.57, name: "Florenceville-Bristol, NB" },
  gagetown: { minLat: 45.77, maxLat: 45.81, minLng: -66.17, maxLng: -66.12, name: "Gagetown, NB" },
  grandebay: { minLat: 45.27, maxLat: 45.31, minLng: -66.22, maxLng: -66.17, name: "Grand Bay-Westfield, NB" },
  grandfallsnb: { minLat: 47.05, maxLat: 47.09, minLng: -67.75, maxLng: -67.7, name: "Grand Falls, NB" },
  grandmanan: { minLat: 44.72, maxLat: 44.76, minLng: -66.82, maxLng: -66.77, name: "Grand Manan, NB" },
  hamptonnb: { minLat: 45.52, maxLat: 45.56, minLng: -65.87, maxLng: -65.82, name: "Hampton, NB" },
  hartlandnb: { minLat: 46.3, maxLat: 46.34, minLng: -67.55, maxLng: -67.5, name: "Hartland, NB" },
  hillsborough: { minLat: 45.9, maxLat: 45.94, minLng: -64.72, maxLng: -64.67, name: "Hillsborough, NB" },
  lamequenb: { minLat: 47.77, maxLat: 47.81, minLng: -64.68, maxLng: -64.63, name: "Lamaque, NB" },
  mcadam: { minLat: 45.58, maxLat: 45.62, minLng: -67.33, maxLng: -67.28, name: "McAdam, NB" },
  milltown: { minLat: 45.17, maxLat: 45.21, minLng: -67.28, maxLng: -67.23, name: "Milltown, NB" },
  neguac: { minLat: 47.27, maxLat: 47.31, minLng: -65.08, maxLng: -65.03, name: "Neguac, NB" },
  newcastle: { minLat: 47.0, maxLat: 47.04, minLng: -65.57, maxLng: -65.52, name: "Newcastle, NB" },

  petitcodiac: { minLat: 45.92, maxLat: 45.96, minLng: -65.18, maxLng: -65.13, name: "Petitcodiac, NB" },
  plaster: { minLat: 46.3, maxLat: 46.34, minLng: -67.38, maxLng: -67.33, name: "Plaster Rock, NB" },
  portelmsnb: { minLat: 45.95, maxLat: 45.99, minLng: -64.78, maxLng: -64.73, name: "Port Elgin, NB" },
  quispamsis: { minLat: 45.43, maxLat: 45.47, minLng: -65.95, maxLng: -65.9, name: "Quispamsis, NB" },
  rexton: { minLat: 46.67, maxLat: 46.71, minLng: -64.88, maxLng: -64.83, name: "Rexton, NB" },
  richibucto: { minLat: 46.67, maxLat: 46.71, minLng: -64.88, maxLng: -64.83, name: "Richibucto, NB" },
  rothesay: { minLat: 45.38, maxLat: 45.42, minLng: -65.97, maxLng: -65.92, name: "Rothesay, NB" },
  saintandrew: { minLat: 45.08, maxLat: 45.12, minLng: -67.07, maxLng: -67.02, name: "St. Andrews, NB" },
  saintgeorgenb: { minLat: 45.13, maxLat: 45.17, minLng: -66.83, maxLng: -66.78, name: "St. George, NB" },
  saintstephen: { minLat: 45.18, maxLat: 45.22, minLng: -67.3, maxLng: -67.25, name: "St. Stephen, NB" },
  shediac: { minLat: 46.22, maxLat: 46.26, minLng: -64.55, maxLng: -64.5, name: "Shediac, NB" },
  shippagan: { minLat: 47.73, maxLat: 47.77, minLng: -64.72, maxLng: -64.67, name: "Shippagan, NB" },
  stquentin: { minLat: 47.5, maxLat: 47.54, minLng: -67.38, maxLng: -67.33, name: "Saint-Quentin, NB" },
  tracadie: { minLat: 47.5, maxLat: 47.54, minLng: -64.92, maxLng: -64.87, name: "Tracadie-Sheila, NB" },

  // Newfoundland Cities
  stjohns: { minLat: 47.5, maxLat: 47.6, minLng: -52.8, maxLng: -52.6, name: "St. John's, NL" },
  mountpearl: { minLat: 47.5, maxLat: 47.6, minLng: -52.9, maxLng: -52.8, name: "Mount Pearl, NL" },
  cornerbrook: { minLat: 48.9, maxLat: 49.0, minLng: -58.0, maxLng: -57.9, name: "Corner Brook, NL" },

  // Newfoundland Small Towns
  gander: { minLat: 48.95, maxLat: 49.0, minLng: -54.58, maxLng: -54.52, name: "Gander, NL" },
  grandfalls: { minLat: 48.92, maxLat: 48.97, minLng: -55.68, maxLng: -55.62, name: "Grand Falls-Windsor, NL" },
  stephenville: { minLat: 48.52, maxLat: 48.57, minLng: -58.6, maxLng: -58.55, name: "Stephenville, NL" },
  carbonear: { minLat: 47.72, maxLat: 47.77, minLng: -53.25, maxLng: -53.2, name: "Carbonear, NL" },
  clarenville: { minLat: 48.15, maxLat: 48.2, minLng: -53.98, maxLng: -53.92, name: "Clarenville, NL" },
  marystown: { minLat: 47.15, maxLat: 47.2, minLng: -55.18, maxLng: -55.12, name: "Marystown, NL" },
  happyvalley: { minLat: 53.3, maxLat: 53.35, minLng: -60.35, maxLng: -60.3, name: "Happy Valley-Goose Bay, NL" },

  // Newfoundland Additional Small Towns (25+)
  badger: { minLat: 48.95, maxLat: 48.99, minLng: -56.1, maxLng: -56.05, name: "Badger, NL" },
  baieverte: { minLat: 49.92, maxLat: 49.96, minLng: -56.22, maxLng: -56.17, name: "Baie Verte, NL" },
  bayroberts: { minLat: 47.58, maxLat: 47.62, minLng: -53.28, maxLng: -53.23, name: "Bay Roberts, NL" },
  bishops: { minLat: 48.52, maxLat: 48.56, minLng: -58.98, maxLng: -58.93, name: "Bishops Falls, NL" },
  bonavista: { minLat: 48.65, maxLat: 48.69, minLng: -53.12, maxLng: -53.07, name: "Bonavista, NL" },
  botwood: { minLat: 49.13, maxLat: 49.17, minLng: -55.37, maxLng: -55.32, name: "Botwood, NL" },
  burgeo: { minLat: 47.6, maxLat: 47.64, minLng: -57.63, maxLng: -57.58, name: "Burgeo, NL" },
  catalina: { minLat: 48.52, maxLat: 48.56, minLng: -53.08, maxLng: -53.03, name: "Catalina, NL" },
  channelport: { minLat: 47.58, maxLat: 47.62, minLng: -59.18, maxLng: -59.13, name: "Channel-Port aux Basques, NL" },
  conception: { minLat: 47.52, maxLat: 47.56, minLng: -52.95, maxLng: -52.9, name: "Conception Bay South, NL" },
  deer: { minLat: 49.17, maxLat: 49.21, minLng: -57.42, maxLng: -57.37, name: "Deer Lake, NL" },
  dildo: { minLat: 47.57, maxLat: 47.61, minLng: -53.57, maxLng: -53.52, name: "Dildo, NL" },
  ferryland: { minLat: 47.02, maxLat: 47.06, minLng: -52.87, maxLng: -52.82, name: "Ferryland, NL" },
  fortunenl: { minLat: 47.07, maxLat: 47.11, minLng: -55.83, maxLng: -55.78, name: "Fortune, NL" },
  harbour: { minLat: 47.62, maxLat: 47.66, minLng: -53.17, maxLng: -53.12, name: "Harbour Grace, NL" },
  labradorcity: { minLat: 52.95, maxLat: 52.99, minLng: -66.92, maxLng: -66.87, name: "Labrador City, NL" },
  lewisporte: { minLat: 49.23, maxLat: 49.27, minLng: -55.07, maxLng: -55.02, name: "Lewisporte, NL" },
  marysharb: { minLat: 47.17, maxLat: 47.21, minLng: -55.17, maxLng: -55.12, name: "Marystown, NL" },
  normans: { minLat: 51.48, maxLat: 51.52, minLng: -56.03, maxLng: -55.98, name: "Normans Cove, NL" },
  pasadena: { minLat: 49.0, maxLat: 49.04, minLng: -57.6, maxLng: -57.55, name: "Pasadena, NL" },
  placentia: { minLat: 47.23, maxLat: 47.27, minLng: -53.98, maxLng: -53.93, name: "Placentia, NL" },
  portauxbasques: { minLat: 47.57, maxLat: 47.61, minLng: -59.15, maxLng: -59.1, name: "Port aux Basques, NL" },
  springdale: { minLat: 49.48, maxLat: 49.52, minLng: -56.08, maxLng: -56.03, name: "Springdale, NL" },
  twillingate: { minLat: 49.65, maxLat: 49.69, minLng: -54.78, maxLng: -54.73, name: "Twillingate, NL" },
  wabana: { minLat: 47.55, maxLat: 47.59, minLng: -52.95, maxLng: -52.9, name: "Wabana, NL" },
  wesleyville: { minLat: 49.1, maxLat: 49.14, minLng: -53.58, maxLng: -53.53, name: "Wesleyville, NL" },

  // PEI Cities
  charlottetown: { minLat: 46.2, maxLat: 46.3, minLng: -63.2, maxLng: -63.1, name: "Charlottetown, PE" },
  summerside: { minLat: 46.3, maxLat: 46.5, minLng: -63.8, maxLng: -63.7, name: "Summerside, PE" },

  // PEI Small Towns
  montague: { minLat: 46.15, maxLat: 46.18, minLng: -62.68, maxLng: -62.62, name: "Montague, PE" },
  souris: { minLat: 46.35, maxLat: 46.38, minLng: -62.28, maxLng: -62.22, name: "Souris, PE" },
  alberton: { minLat: 46.8, maxLat: 46.83, minLng: -64.08, maxLng: -64.02, name: "Alberton, PE" },
  kensington: { minLat: 46.42, maxLat: 46.45, minLng: -63.65, maxLng: -63.6, name: "Kensington, PE" },


  // PEI Additional Small Towns (15+)
  borden: { minLat: 46.23, maxLat: 46.27, minLng: -63.72, maxLng: -63.67, name: "Borden-Carleton, PE" },
  cavendish: { minLat: 46.48, maxLat: 46.52, minLng: -63.4, maxLng: -63.35, name: "Cavendish, PE" },

  georgetownpe: { minLat: 46.18, maxLat: 46.22, minLng: -62.55, maxLng: -62.5, name: "Georgetown, PE" },
  hunterpei: { minLat: 46.4, maxLat: 46.44, minLng: -63.8, maxLng: -63.75, name: "Hunter River, PE" },
  murrayharbour: { minLat: 46.08, maxLat: 46.12, minLng: -62.55, maxLng: -62.5, name: "Murray Harbour, PE" },
  murrayriver: { minLat: 46.02, maxLat: 46.06, minLng: -62.55, maxLng: -62.5, name: "Murray River, PE" },
  northrustico: { minLat: 46.45, maxLat: 46.49, minLng: -63.32, maxLng: -63.27, name: "North Rustico, PE" },
  oleary: { minLat: 46.7, maxLat: 46.74, minLng: -64.0, maxLng: -63.95, name: "O'Leary, PE" },
  stpeters: { minLat: 46.45, maxLat: 46.49, minLng: -62.58, maxLng: -62.53, name: "St. Peters, PE" },
  tigniosh: { minLat: 46.93, maxLat: 46.97, minLng: -64.05, maxLng: -64.0, name: "Tignish, PE" },

  wood: { minLat: 46.1, maxLat: 46.14, minLng: -62.72, maxLng: -62.67, name: "Wood Islands, PE" },

  // Yukon & Territories - Capitals
  whitehorse: { minLat: 60.7, maxLat: 60.8, minLng: -135.1, maxLng: -135.0, name: "Whitehorse, YT" },
  yellowknife: { minLat: 62.4, maxLat: 62.5, minLng: -114.5, maxLng: -114.3, name: "Yellowknife, NT" },
  iqaluit: { minLat: 63.7, maxLat: 63.8, minLng: -68.6, maxLng: -68.5, name: "Iqaluit, NU" },

  // Yukon Communities (10+)
  dawsoncity: { minLat: 64.05, maxLat: 64.08, minLng: -139.45, maxLng: -139.4, name: "Dawson City, YT" },
  watsonlake: { minLat: 60.06, maxLat: 60.09, minLng: -128.72, maxLng: -128.68, name: "Watson Lake, YT" },
  hainesjunction: { minLat: 60.75, maxLat: 60.78, minLng: -137.52, maxLng: -137.48, name: "Haines Junction, YT" },
  carmacks: { minLat: 62.08, maxLat: 62.11, minLng: -136.32, maxLng: -136.28, name: "Carmacks, YT" },
  faro: { minLat: 62.22, maxLat: 62.25, minLng: -133.38, maxLng: -133.34, name: "Faro, YT" },
  mayo: { minLat: 63.58, maxLat: 63.61, minLng: -135.9, maxLng: -135.86, name: "Mayo, YT" },
  teslin: { minLat: 60.17, maxLat: 60.2, minLng: -132.75, maxLng: -132.71, name: "Teslin, YT" },
  carcross: { minLat: 60.17, maxLat: 60.2, minLng: -134.72, maxLng: -134.68, name: "Carcross, YT" },
  rossriver: { minLat: 61.98, maxLat: 62.01, minLng: -132.45, maxLng: -132.41, name: "Ross River, YT" },
  pellyyk: { minLat: 62.82, maxLat: 62.85, minLng: -136.6, maxLng: -136.56, name: "Pelly Crossing, YT" },
  destruction: { minLat: 61.25, maxLat: 61.28, minLng: -138.82, maxLng: -138.78, name: "Destruction Bay, YT" },
  beavercreek: { minLat: 62.38, maxLat: 62.41, minLng: -140.88, maxLng: -140.84, name: "Beaver Creek, YT" },
  burwash: { minLat: 61.37, maxLat: 61.4, minLng: -139.02, maxLng: -138.98, name: "Burwash Landing, YT" },

  // Northwest Territories Communities (10+)
  hayriver: { minLat: 60.82, maxLat: 60.85, minLng: -115.75, maxLng: -115.71, name: "Hay River, NT" },
  inuvik: { minLat: 68.35, maxLat: 68.38, minLng: -133.75, maxLng: -133.71, name: "Inuvik, NT" },
  fortsmith: { minLat: 60.0, maxLat: 60.03, minLng: -111.9, maxLng: -111.86, name: "Fort Smith, NT" },
  normanwells: { minLat: 65.28, maxLat: 65.31, minLng: -126.85, maxLng: -126.81, name: "Norman Wells, NT" },
  fortsimpson: { minLat: 61.86, maxLat: 61.89, minLng: -121.38, maxLng: -121.34, name: "Fort Simpson, NT" },
  behchoko: { minLat: 62.8, maxLat: 62.83, minLng: -116.05, maxLng: -116.01, name: "Behchoko, NT" },
  fortprovidence: { minLat: 62.27, maxLat: 62.3, minLng: -117.68, maxLng: -117.64, name: "Fort Providence, NT" },
  tuktoyaktuk: { minLat: 69.43, maxLat: 69.46, minLng: -133.05, maxLng: -133.01, name: "Tuktoyaktuk, NT" },
  fortresolution: { minLat: 61.17, maxLat: 61.2, minLng: -113.68, maxLng: -113.64, name: "Fort Resolution, NT" },
  fortmcpherson: { minLat: 67.43, maxLat: 67.46, minLng: -134.9, maxLng: -134.86, name: "Fort McPherson, NT" },
  aklavik: { minLat: 68.22, maxLat: 68.25, minLng: -135.02, maxLng: -134.98, name: "Aklavik, NT" },
  enterprisent: { minLat: 60.55, maxLat: 60.58, minLng: -116.07, maxLng: -116.03, name: "Enterprise, NT" },
  fortliard: { minLat: 60.23, maxLat: 60.26, minLng: -123.48, maxLng: -123.44, name: "Fort Liard, NT" },
  wrigley: { minLat: 63.22, maxLat: 63.25, minLng: -123.45, maxLng: -123.41, name: "Wrigley, NT" },

  // Nunavut Communities (where Street View may exist)
  rankininlet: { minLat: 62.8, maxLat: 62.83, minLng: -92.1, maxLng: -92.06, name: "Rankin Inlet, NU" },
  cambridgebay: { minLat: 69.11, maxLat: 69.14, minLng: -105.07, maxLng: -105.03, name: "Cambridge Bay, NU" },
  bakerlake: { minLat: 64.31, maxLat: 64.34, minLng: -96.05, maxLng: -96.01, name: "Baker Lake, NU" },
  arviat: { minLat: 61.1, maxLat: 61.13, minLng: -94.08, maxLng: -94.04, name: "Arviat, NU" },
  pondinlet: { minLat: 72.69, maxLat: 72.72, minLng: -77.97, maxLng: -77.93, name: "Pond Inlet, NU" },
  pangnirtung: { minLat: 66.14, maxLat: 66.17, minLng: -65.72, maxLng: -65.68, name: "Pangnirtung, NU" },
  igloolik: { minLat: 69.37, maxLat: 69.4, minLng: -81.82, maxLng: -81.78, name: "Igloolik, NU" },
  kugluktuk: { minLat: 67.82, maxLat: 67.85, minLng: -115.12, maxLng: -115.08, name: "Kugluktuk, NU" },
  gjoa: { minLat: 68.63, maxLat: 68.66, minLng: -95.88, maxLng: -95.84, name: "Gjoa Haven, NU" },
  capedorset: { minLat: 64.23, maxLat: 64.26, minLng: -76.55, maxLng: -76.51, name: "Cape Dorset, NU" },

  // Maritime Provinces
  "nova scotia": { minLat: 43.4, maxLat: 47.0, minLng: -66.3, maxLng: -59.7, name: "Nova Scotia" },
  ns: { minLat: 43.4, maxLat: 47.0, minLng: -66.3, maxLng: -59.7, name: "Nova Scotia" },
  "new brunswick": { minLat: 45.0, maxLat: 48.1, minLng: -69.1, maxLng: -63.7, name: "New Brunswick" },
  nb: { minLat: 45.0, maxLat: 48.1, minLng: -69.1, maxLng: -63.7, name: "New Brunswick" },
  "prince edward island": { minLat: 46.0, maxLat: 47.1, minLng: -64.5, maxLng: -61.9, name: "Prince Edward Island" },
  pei: { minLat: 46.0, maxLat: 47.1, minLng: -64.5, maxLng: -61.9, name: "Prince Edward Island" },
  "newfoundland and labrador": { minLat: 46.6, maxLat: 60.4, minLng: -67.8, maxLng: -52.6, name: "Newfoundland and Labrador" },
  newfoundland: { minLat: 46.6, maxLat: 51.7, minLng: -59.5, maxLng: -52.6, name: "Newfoundland" },
  nl: { minLat: 46.6, maxLat: 60.4, minLng: -67.8, maxLng: -52.6, name: "Newfoundland and Labrador" },

  // Western Provinces
  alberta: { minLat: 49.0, maxLat: 60.0, minLng: -120.0, maxLng: -110.0, name: "Alberta" },
  ab: { minLat: 49.0, maxLat: 60.0, minLng: -120.0, maxLng: -110.0, name: "Alberta" },
  "british columbia": { minLat: 48.3, maxLat: 60.0, minLng: -139.0, maxLng: -114.0, name: "British Columbia" },
  bc: { minLat: 48.3, maxLat: 60.0, minLng: -139.0, maxLng: -114.0, name: "British Columbia" },
  manitoba: { minLat: 49.0, maxLat: 60.0, minLng: -102.0, maxLng: -89.0, name: "Manitoba" },
  mb: { minLat: 49.0, maxLat: 60.0, minLng: -102.0, maxLng: -89.0, name: "Manitoba" },
  saskatchewan: { minLat: 49.0, maxLat: 60.0, minLng: -110.0, maxLng: -101.4, name: "Saskatchewan" },
  sk: { minLat: 49.0, maxLat: 60.0, minLng: -110.0, maxLng: -101.4, name: "Saskatchewan" },

  // Central Provinces
  ontario: { minLat: 41.7, maxLat: 56.9, minLng: -95.2, maxLng: -74.3, name: "Ontario" },
  on: { minLat: 41.7, maxLat: 56.9, minLng: -95.2, maxLng: -74.3, name: "Ontario" },
  quebecprovince: { minLat: 45.0, maxLat: 62.6, minLng: -79.8, maxLng: -57.1, name: "Quebec" },
  qc: { minLat: 45.0, maxLat: 62.6, minLng: -79.8, maxLng: -57.1, name: "Quebec" },

  // Territories (very large, mostly wilderness - lower success rate expected)
  yukon: { minLat: 60.0, maxLat: 69.6, minLng: -141.0, maxLng: -123.8, name: "Yukon" },
  yt: { minLat: 60.0, maxLat: 69.6, minLng: -141.0, maxLng: -123.8, name: "Yukon" },
  "northwest territories": { minLat: 60.0, maxLat: 78.8, minLng: -136.5, maxLng: -102.0, name: "Northwest Territories" },
  nwt: { minLat: 60.0, maxLat: 78.8, minLng: -136.5, maxLng: -102.0, name: "Northwest Territories" },
  nunavut: { minLat: 60.0, maxLat: 83.1, minLng: -120.0, maxLng: -61.0, name: "Nunavut" },
  nu: { minLat: 60.0, maxLat: 83.1, minLng: -120.0, maxLng: -61.0, name: "Nunavut" },

  // === UNITED STATES ===
  // Major US Cities
  newyork: { minLat: 40.5, maxLat: 40.9, minLng: -74.3, maxLng: -73.7, name: "New York, NY" },
  losangeles: { minLat: 33.7, maxLat: 34.3, minLng: -118.7, maxLng: -118.1, name: "Los Angeles, CA" },
  chicago: { minLat: 41.6, maxLat: 42.0, minLng: -87.9, maxLng: -87.5, name: "Chicago, IL" },

  phoenix: { minLat: 33.3, maxLat: 33.7, minLng: -112.3, maxLng: -111.9, name: "Phoenix, AZ" },
  philadelphia: { minLat: 39.9, maxLat: 40.1, minLng: -75.3, maxLng: -75.1, name: "Philadelphia, PA" },
  sanantonio: { minLat: 29.3, maxLat: 29.6, minLng: -98.7, maxLng: -98.3, name: "San Antonio, TX" },
  sandiego: { minLat: 32.6, maxLat: 32.9, minLng: -117.3, maxLng: -117.0, name: "San Diego, CA" },
  dallas: { minLat: 32.6, maxLat: 33.0, minLng: -97.0, maxLng: -96.6, name: "Dallas, TX" },
  sanjose: { minLat: 37.2, maxLat: 37.4, minLng: -122.0, maxLng: -121.8, name: "San Jose, CA" },
  austin: { minLat: 30.1, maxLat: 30.5, minLng: -97.9, maxLng: -97.6, name: "Austin, TX" },
  jacksonville: { minLat: 30.1, maxLat: 30.5, minLng: -81.8, maxLng: -81.4, name: "Jacksonville, FL" },
  fortworth: { minLat: 32.6, maxLat: 32.9, minLng: -97.5, maxLng: -97.2, name: "Fort Worth, TX" },
  columbus: { minLat: 39.9, maxLat: 40.1, minLng: -83.1, maxLng: -82.9, name: "Columbus, OH" },
  sanfrancisco: { minLat: 37.7, maxLat: 37.8, minLng: -122.5, maxLng: -122.4, name: "San Francisco, CA" },
  charlotte: { minLat: 35.1, maxLat: 35.4, minLng: -81.0, maxLng: -80.7, name: "Charlotte, NC" },
  indianapolis: { minLat: 39.7, maxLat: 39.9, minLng: -86.3, maxLng: -86.0, name: "Indianapolis, IN" },
  seattle: { minLat: 47.5, maxLat: 47.7, minLng: -122.4, maxLng: -122.2, name: "Seattle, WA" },
  denver: { minLat: 39.6, maxLat: 39.9, minLng: -105.1, maxLng: -104.8, name: "Denver, CO" },
  washington: { minLat: 38.8, maxLat: 39.0, minLng: -77.1, maxLng: -76.9, name: "Washington, DC" },

  elpaso: { minLat: 31.7, maxLat: 31.9, minLng: -106.5, maxLng: -106.3, name: "El Paso, TX" },
  nashville: { minLat: 36.1, maxLat: 36.2, minLng: -86.9, maxLng: -86.7, name: "Nashville, TN" },
  detroit: { minLat: 42.3, maxLat: 42.4, minLng: -83.3, maxLng: -83.0, name: "Detroit, MI" },
  portland: { minLat: 45.4, maxLat: 45.6, minLng: -122.8, maxLng: -122.5, name: "Portland, OR" },
  lasvegas: { minLat: 36.0, maxLat: 36.3, minLng: -115.3, maxLng: -115.0, name: "Las Vegas, NV" },
  memphis: { minLat: 35.0, maxLat: 35.2, minLng: -90.1, maxLng: -89.8, name: "Memphis, TN" },
  baltimore: { minLat: 39.2, maxLat: 39.4, minLng: -76.7, maxLng: -76.5, name: "Baltimore, MD" },
  milwaukee: { minLat: 42.9, maxLat: 43.1, minLng: -88.1, maxLng: -87.9, name: "Milwaukee, WI" },
  albuquerque: { minLat: 35.0, maxLat: 35.2, minLng: -106.8, maxLng: -106.5, name: "Albuquerque, NM" },
  tucson: { minLat: 32.1, maxLat: 32.4, minLng: -111.1, maxLng: -110.8, name: "Tucson, AZ" },
  fresno: { minLat: 36.7, maxLat: 36.8, minLng: -119.9, maxLng: -119.7, name: "Fresno, CA" },
  mesa: { minLat: 33.3, maxLat: 33.5, minLng: -111.9, maxLng: -111.6, name: "Mesa, AZ" },
  sacramento: { minLat: 38.5, maxLat: 38.6, minLng: -121.5, maxLng: -121.4, name: "Sacramento, CA" },
  atlanta: { minLat: 33.6, maxLat: 33.9, minLng: -84.6, maxLng: -84.3, name: "Atlanta, GA" },
  kansascity: { minLat: 39.0, maxLat: 39.3, minLng: -94.7, maxLng: -94.4, name: "Kansas City, MO" },
  coloradosprings: { minLat: 38.8, maxLat: 38.9, minLng: -104.9, maxLng: -104.7, name: "Colorado Springs, CO" },
  miami: { minLat: 25.7, maxLat: 25.9, minLng: -80.3, maxLng: -80.1, name: "Miami, FL" },
  raleigh: { minLat: 35.7, maxLat: 35.9, minLng: -78.7, maxLng: -78.6, name: "Raleigh, NC" },
  omaha: { minLat: 41.2, maxLat: 41.3, minLng: -96.1, maxLng: -95.9, name: "Omaha, NE" },
  longbeach: { minLat: 33.7, maxLat: 33.8, minLng: -118.3, maxLng: -118.1, name: "Long Beach, CA" },
  virginiabeach: { minLat: 36.7, maxLat: 36.9, minLng: -76.1, maxLng: -75.9, name: "Virginia Beach, VA" },
  oakland: { minLat: 37.7, maxLat: 37.9, minLng: -122.3, maxLng: -122.1, name: "Oakland, CA" },
  minneapolis: { minLat: 44.9, maxLat: 45.1, minLng: -93.3, maxLng: -93.2, name: "Minneapolis, MN" },
  tampa: { minLat: 27.9, maxLat: 28.0, minLng: -82.6, maxLng: -82.4, name: "Tampa, FL" },
  neworleans: { minLat: 29.9, maxLat: 30.0, minLng: -90.1, maxLng: -89.9, name: "New Orleans, LA" },

  // Alaska Cities & Towns
  anchorage: { minLat: 61.1, maxLat: 61.25, minLng: -150.0, maxLng: -149.75, name: "Anchorage, AK" },
  fairbanks: { minLat: 64.82, maxLat: 64.87, minLng: -147.78, maxLng: -147.68, name: "Fairbanks, AK" },
  juneau: { minLat: 58.28, maxLat: 58.32, minLng: -134.45, maxLng: -134.38, name: "Juneau, AK" },
  sitka: { minLat: 57.05, maxLat: 57.08, minLng: -135.35, maxLng: -135.3, name: "Sitka, AK" },
  ketchikan: { minLat: 55.34, maxLat: 55.36, minLng: -131.68, maxLng: -131.62, name: "Ketchikan, AK" },
  kodiak: { minLat: 57.78, maxLat: 57.81, minLng: -152.42, maxLng: -152.38, name: "Kodiak, AK" },
  nome: { minLat: 64.5, maxLat: 64.52, minLng: -165.43, maxLng: -165.38, name: "Nome, AK" },
  barrow: { minLat: 71.28, maxLat: 71.31, minLng: -156.8, maxLng: -156.75, name: "Utqiagvik (Barrow), AK" },
  bethel: { minLat: 60.78, maxLat: 60.81, minLng: -161.78, maxLng: -161.73, name: "Bethel, AK" },
  palmer: { minLat: 61.6, maxLat: 61.62, minLng: -149.12, maxLng: -149.08, name: "Palmer, AK" },
  wasilla: { minLat: 61.58, maxLat: 61.6, minLng: -149.47, maxLng: -149.42, name: "Wasilla, AK" },
  valdez: { minLat: 61.12, maxLat: 61.14, minLng: -146.38, maxLng: -146.33, name: "Valdez, AK" },
  seward: { minLat: 60.1, maxLat: 60.12, minLng: -149.45, maxLng: -149.42, name: "Seward, AK" },
  homer: { minLat: 59.64, maxLat: 59.66, minLng: -151.55, maxLng: -151.5, name: "Homer, AK" },
  soldotna: { minLat: 60.48, maxLat: 60.5, minLng: -151.08, maxLng: -151.03, name: "Soldotna, AK" },
  kenai: { minLat: 60.55, maxLat: 60.57, minLng: -151.27, maxLng: -151.23, name: "Kenai, AK" },
  cordova: { minLat: 60.54, maxLat: 60.56, minLng: -145.77, maxLng: -145.73, name: "Cordova, AK" },
  skagway: { minLat: 59.45, maxLat: 59.47, minLng: -135.32, maxLng: -135.28, name: "Skagway, AK" },
  haines: { minLat: 59.23, maxLat: 59.25, minLng: -135.47, maxLng: -135.42, name: "Haines, AK" },
  petersburg: { minLat: 56.81, maxLat: 56.83, minLng: -132.98, maxLng: -132.93, name: "Petersburg, AK" },
  wrangell: { minLat: 56.47, maxLat: 56.49, minLng: -132.38, maxLng: -132.35, name: "Wrangell, AK" },
  deltajunction: { minLat: 64.04, maxLat: 64.06, minLng: -145.73, maxLng: -145.7, name: "Delta Junction, AK" },
  tok: { minLat: 63.33, maxLat: 63.35, minLng: -143.0, maxLng: -142.97, name: "Tok, AK" },
  healy: { minLat: 63.85, maxLat: 63.87, minLng: -148.98, maxLng: -148.95, name: "Healy, AK" },
  talkeetna: { minLat: 62.32, maxLat: 62.34, minLng: -150.12, maxLng: -150.08, name: "Talkeetna, AK" },
  alaska: { minLat: 51.2, maxLat: 71.4, minLng: -180.0, maxLng: -130.0, name: "Alaska" },
  ak: { minLat: 54.0, maxLat: 71.5, minLng: -170.0, maxLng: -130.0, name: "Alaska" },

  // === EUROPE ===
  // UK
  london: { minLat: 51.3, maxLat: 51.7, minLng: -0.5, maxLng: 0.3, name: "London, UK" },
  manchester: { minLat: 53.4, maxLat: 53.5, minLng: -2.3, maxLng: -2.2, name: "Manchester, UK" },
  birmingham: { minLat: 52.4, maxLat: 52.5, minLng: -2.0, maxLng: -1.8, name: "Birmingham, UK" },
  glasgow: { minLat: 55.8, maxLat: 55.9, minLng: -4.3, maxLng: -4.2, name: "Glasgow, UK" },

  edinburgh: { minLat: 55.9, maxLat: 56.0, minLng: -3.3, maxLng: -3.1, name: "Edinburgh, UK" },
  leeds: { minLat: 53.7, maxLat: 53.9, minLng: -1.6, maxLng: -1.5, name: "Leeds, UK" },
  bristol: { minLat: 51.4, maxLat: 51.5, minLng: -2.7, maxLng: -2.5, name: "Bristol, UK" },

  // France
  paris: { minLat: 48.8, maxLat: 48.9, minLng: 2.2, maxLng: 2.5, name: "Paris, France" },
  marseille: { minLat: 43.2, maxLat: 43.4, minLng: 5.3, maxLng: 5.5, name: "Marseille, France" },
  lyon: { minLat: 45.7, maxLat: 45.8, minLng: 4.8, maxLng: 4.9, name: "Lyon, France" },
  toulouse: { minLat: 43.5, maxLat: 43.7, minLng: 1.3, maxLng: 1.5, name: "Toulouse, France" },
  nice: { minLat: 43.6, maxLat: 43.7, minLng: 7.2, maxLng: 7.3, name: "Nice, France" },
  nantes: { minLat: 47.2, maxLat: 47.3, minLng: -1.6, maxLng: -1.5, name: "Nantes, France" },
  bordeaux: { minLat: 44.8, maxLat: 44.9, minLng: -0.6, maxLng: -0.5, name: "Bordeaux, France" },

  // Germany
  berlin: { minLat: 52.4, maxLat: 52.6, minLng: 13.3, maxLng: 13.5, name: "Berlin, Germany" },
  hamburg: { minLat: 53.5, maxLat: 53.6, minLng: 9.9, maxLng: 10.1, name: "Hamburg, Germany" },
  munich: { minLat: 48.1, maxLat: 48.2, minLng: 11.5, maxLng: 11.6, name: "Munich, Germany" },
  cologne: { minLat: 50.9, maxLat: 51.0, minLng: 6.9, maxLng: 7.0, name: "Cologne, Germany" },
  frankfurt: { minLat: 50.1, maxLat: 50.2, minLng: 8.6, maxLng: 8.7, name: "Frankfurt, Germany" },
  stuttgart: { minLat: 48.7, maxLat: 48.8, minLng: 9.1, maxLng: 9.2, name: "Stuttgart, Germany" },
  dusseldorf: { minLat: 51.2, maxLat: 51.3, minLng: 6.7, maxLng: 6.8, name: "Düsseldorf, Germany" },
  dortmund: { minLat: 51.5, maxLat: 51.6, minLng: 7.4, maxLng: 7.5, name: "Dortmund, Germany" },

  // Spain
  madrid: { minLat: 40.3, maxLat: 40.5, minLng: -3.8, maxLng: -3.6, name: "Madrid, Spain" },
  barcelona: { minLat: 41.3, maxLat: 41.5, minLng: 2.1, maxLng: 2.2, name: "Barcelona, Spain" },
  valencia: { minLat: 39.4, maxLat: 39.5, minLng: -0.4, maxLng: -0.3, name: "Valencia, Spain" },
  seville: { minLat: 37.3, maxLat: 37.4, minLng: -6.0, maxLng: -5.9, name: "Seville, Spain" },
  bilbao: { minLat: 43.2, maxLat: 43.3, minLng: -2.9, maxLng: -2.9, name: "Bilbao, Spain" },
  malaga: { minLat: 36.7, maxLat: 36.8, minLng: -4.5, maxLng: -4.4, name: "Málaga, Spain" },

  // Italy
  rome: { minLat: 41.8, maxLat: 41.9, minLng: 12.4, maxLng: 12.5, name: "Rome, Italy" },
  milan: { minLat: 45.4, maxLat: 45.5, minLng: 9.1, maxLng: 9.2, name: "Milan, Italy" },
  naples: { minLat: 40.8, maxLat: 40.9, minLng: 14.2, maxLng: 14.3, name: "Naples, Italy" },
  turin: { minLat: 45.0, maxLat: 45.1, minLng: 7.6, maxLng: 7.7, name: "Turin, Italy" },
  florence: { minLat: 43.7, maxLat: 43.8, minLng: 11.2, maxLng: 11.3, name: "Florence, Italy" },
  venice: { minLat: 45.4, maxLat: 45.5, minLng: 12.3, maxLng: 12.4, name: "Venice, Italy" },

  // Netherlands
  amsterdam: { minLat: 52.3, maxLat: 52.4, minLng: 4.8, maxLng: 5.0, name: "Amsterdam, Netherlands" },
  rotterdam: { minLat: 51.9, maxLat: 52.0, minLng: 4.4, maxLng: 4.5, name: "Rotterdam, Netherlands" },
  thehague: { minLat: 52.0, maxLat: 52.1, minLng: 4.2, maxLng: 4.4, name: "The Hague, Netherlands" },
  utrecht: { minLat: 52.1, maxLat: 52.1, minLng: 5.1, maxLng: 5.1, name: "Utrecht, Netherlands" },

  // Other Europe
  brussels: { minLat: 50.8, maxLat: 50.9, minLng: 4.3, maxLng: 4.4, name: "Brussels, Belgium" },
  vienna: { minLat: 48.1, maxLat: 48.3, minLng: 16.3, maxLng: 16.5, name: "Vienna, Austria" },

  geneva: { minLat: 46.2, maxLat: 46.2, minLng: 6.1, maxLng: 6.2, name: "Geneva, Switzerland" },
  stockholm: { minLat: 59.3, maxLat: 59.4, minLng: 18.0, maxLng: 18.1, name: "Stockholm, Sweden" },
  copenhagen: { minLat: 55.6, maxLat: 55.7, minLng: 12.5, maxLng: 12.6, name: "Copenhagen, Denmark" },
  oslo: { minLat: 59.9, maxLat: 60.0, minLng: 10.7, maxLng: 10.8, name: "Oslo, Norway" },
  helsinki: { minLat: 60.1, maxLat: 60.2, minLng: 24.9, maxLng: 25.0, name: "Helsinki, Finland" },
  dublin: { minLat: 53.3, maxLat: 53.4, minLng: -6.3, maxLng: -6.2, name: "Dublin, Ireland" },
  lisbon: { minLat: 38.7, maxLat: 38.8, minLng: -9.2, maxLng: -9.1, name: "Lisbon, Portugal" },
  porto: { minLat: 41.1, maxLat: 41.2, minLng: -8.7, maxLng: -8.6, name: "Porto, Portugal" },
  prague: { minLat: 50.0, maxLat: 50.1, minLng: 14.4, maxLng: 14.5, name: "Prague, Czech Republic" },
  budapest: { minLat: 47.4, maxLat: 47.5, minLng: 19.0, maxLng: 19.1, name: "Budapest, Hungary" },
  warsaw: { minLat: 52.2, maxLat: 52.3, minLng: 20.9, maxLng: 21.1, name: "Warsaw, Poland" },
  krakow: { minLat: 50.0, maxLat: 50.1, minLng: 19.9, maxLng: 20.0, name: "Kraków, Poland" },
  bucharest: { minLat: 44.4, maxLat: 44.5, minLng: 26.0, maxLng: 26.1, name: "Bucharest, Romania" },


  // === ASIA ===
  // Japan
  tokyo: { minLat: 35.6, maxLat: 35.7, minLng: 139.6, maxLng: 139.8, name: "Tokyo, Japan" },
  osaka: { minLat: 34.6, maxLat: 34.7, minLng: 135.4, maxLng: 135.6, name: "Osaka, Japan" },
  yokohama: { minLat: 35.4, maxLat: 35.5, minLng: 139.6, maxLng: 139.7, name: "Yokohama, Japan" },
  nagoya: { minLat: 35.1, maxLat: 35.2, minLng: 136.9, maxLng: 137.0, name: "Nagoya, Japan" },
  sapporo: { minLat: 43.0, maxLat: 43.1, minLng: 141.3, maxLng: 141.4, name: "Sapporo, Japan" },
  fukuoka: { minLat: 33.5, maxLat: 33.6, minLng: 130.3, maxLng: 130.5, name: "Fukuoka, Japan" },
  kyoto: { minLat: 35.0, maxLat: 35.1, minLng: 135.7, maxLng: 135.8, name: "Kyoto, Japan" },
  kobe: { minLat: 34.6, maxLat: 34.7, minLng: 135.1, maxLng: 135.2, name: "Kobe, Japan" },

  // China
  beijing: { minLat: 39.8, maxLat: 40.0, minLng: 116.3, maxLng: 116.5, name: "Beijing, China" },
  shanghai: { minLat: 31.1, maxLat: 31.4, minLng: 121.3, maxLng: 121.6, name: "Shanghai, China" },
  guangzhou: { minLat: 23.0, maxLat: 23.3, minLng: 113.2, maxLng: 113.4, name: "Guangzhou, China" },
  shenzhen: { minLat: 22.5, maxLat: 22.7, minLng: 114.0, maxLng: 114.2, name: "Shenzhen, China" },
  chengdu: { minLat: 30.6, maxLat: 30.7, minLng: 104.0, maxLng: 104.1, name: "Chengdu, China" },
  hangzhou: { minLat: 30.2, maxLat: 30.3, minLng: 120.1, maxLng: 120.2, name: "Hangzhou, China" },
  xian: { minLat: 34.2, maxLat: 34.3, minLng: 108.9, maxLng: 109.0, name: "Xi'an, China" },

  // South Korea
  seoul: { minLat: 37.5, maxLat: 37.6, minLng: 126.9, maxLng: 127.1, name: "Seoul, South Korea" },
  busan: { minLat: 35.1, maxLat: 35.2, minLng: 129.0, maxLng: 129.1, name: "Busan, South Korea" },
  incheon: { minLat: 37.4, maxLat: 37.5, minLng: 126.6, maxLng: 126.7, name: "Incheon, South Korea" },
  daegu: { minLat: 35.8, maxLat: 35.9, minLng: 128.5, maxLng: 128.7, name: "Daegu, South Korea" },

  // Southeast Asia
  singapore: { minLat: 1.2, maxLat: 1.5, minLng: 103.6, maxLng: 104.0, name: "Singapore" },
  bangkok: { minLat: 13.7, maxLat: 13.8, minLng: 100.4, maxLng: 100.6, name: "Bangkok, Thailand" },
  kualalumpur: { minLat: 3.0, maxLat: 3.2, minLng: 101.6, maxLng: 101.8, name: "Kuala Lumpur, Malaysia" },
  jakarta: { minLat: -6.3, maxLat: -6.1, minLng: 106.7, maxLng: 106.9, name: "Jakarta, Indonesia" },
  manila: { minLat: 14.5, maxLat: 14.7, minLng: 120.9, maxLng: 121.1, name: "Manila, Philippines" },
  hanoi: { minLat: 21.0, maxLat: 21.1, minLng: 105.8, maxLng: 105.9, name: "Hanoi, Vietnam" },
  hochiminhcity: { minLat: 10.7, maxLat: 10.9, minLng: 106.6, maxLng: 106.8, name: "Ho Chi Minh City, Vietnam" },

  // Middle East
  dubai: { minLat: 25.0, maxLat: 25.3, minLng: 55.1, maxLng: 55.4, name: "Dubai, UAE" },
  abudhabi: { minLat: 24.4, maxLat: 24.5, minLng: 54.3, maxLng: 54.5, name: "Abu Dhabi, UAE" },
  telaviv: { minLat: 32.0, maxLat: 32.1, minLng: 34.7, maxLng: 34.8, name: "Tel Aviv, Israel" },
  riyadh: { minLat: 24.6, maxLat: 24.8, minLng: 46.6, maxLng: 46.8, name: "Riyadh, Saudi Arabia" },
  doha: { minLat: 25.2, maxLat: 25.4, minLng: 51.4, maxLng: 51.6, name: "Doha, Qatar" },
  istanbul: { minLat: 41.0, maxLat: 41.1, minLng: 28.9, maxLng: 29.0, name: "Istanbul, Turkey" },
  ankara: { minLat: 39.9, maxLat: 40.0, minLng: 32.8, maxLng: 32.9, name: "Ankara, Turkey" },

  // India
  mumbai: { minLat: 19.0, maxLat: 19.3, minLng: 72.8, maxLng: 73.0, name: "Mumbai, India" },

  bangalore: { minLat: 12.9, maxLat: 13.0, minLng: 77.5, maxLng: 77.7, name: "Bangalore, India" },
  hyderabad: { minLat: 17.3, maxLat: 17.5, minLng: 78.4, maxLng: 78.5, name: "Hyderabad, India" },
  chennai: { minLat: 13.0, maxLat: 13.1, minLng: 80.2, maxLng: 80.3, name: "Chennai, India" },
  kolkata: { minLat: 22.5, maxLat: 22.6, minLng: 88.3, maxLng: 88.4, name: "Kolkata, India" },
  pune: { minLat: 18.5, maxLat: 18.6, minLng: 73.8, maxLng: 73.9, name: "Pune, India" },

  // === AUSTRALIA & OCEANIA ===
  sydneyau: { minLat: -33.9, maxLat: -33.8, minLng: 151.1, maxLng: 151.3, name: "Sydney, Australia" },
  melbourne: { minLat: -37.9, maxLat: -37.7, minLng: 144.9, maxLng: 145.0, name: "Melbourne, Australia" },
  brisbane: { minLat: -27.5, maxLat: -27.4, minLng: 153.0, maxLng: 153.1, name: "Brisbane, Australia" },

  adelaide: { minLat: -35.0, maxLat: -34.9, minLng: 138.5, maxLng: 138.6, name: "Adelaide, Australia" },
  goldcoast: { minLat: -28.2, maxLat: -27.9, minLng: 153.4, maxLng: 153.5, name: "Gold Coast, Australia" },
  canberra: { minLat: -35.3, maxLat: -35.2, minLng: 149.1, maxLng: 149.2, name: "Canberra, Australia" },
  auckland: { minLat: -36.9, maxLat: -36.8, minLng: 174.7, maxLng: 174.8, name: "Auckland, New Zealand" },

  christchurch: { minLat: -43.6, maxLat: -43.5, minLng: 172.6, maxLng: 172.7, name: "Christchurch, New Zealand" },

  // === SOUTH AMERICA ===
  saopaulo: { minLat: -23.6, maxLat: -23.5, minLng: -46.7, maxLng: -46.6, name: "São Paulo, Brazil" },
  riodejaneiro: { minLat: -23.0, maxLat: -22.8, minLng: -43.3, maxLng: -43.1, name: "Rio de Janeiro, Brazil" },
  brasilia: { minLat: -15.9, maxLat: -15.7, minLng: -48.0, maxLng: -47.8, name: "Brasília, Brazil" },
  salvador: { minLat: -13.0, maxLat: -12.9, minLng: -38.6, maxLng: -38.4, name: "Salvador, Brazil" },
  fortaleza: { minLat: -3.8, maxLat: -3.7, minLng: -38.6, maxLng: -38.5, name: "Fortaleza, Brazil" },
  buenosaires: { minLat: -34.7, maxLat: -34.5, minLng: -58.5, maxLng: -58.3, name: "Buenos Aires, Argentina" },
  cordoba: { minLat: -31.5, maxLat: -31.4, minLng: -64.2, maxLng: -64.1, name: "Córdoba, Argentina" },
  santiago: { minLat: -33.5, maxLat: -33.4, minLng: -70.7, maxLng: -70.6, name: "Santiago, Chile" },
  lima: { minLat: -12.1, maxLat: -12.0, minLng: -77.1, maxLng: -77.0, name: "Lima, Peru" },
  bogota: { minLat: 4.5, maxLat: 4.7, minLng: -74.2, maxLng: -74.0, name: "Bogotá, Colombia" },
  medellin: { minLat: 6.2, maxLat: 6.3, minLng: -75.6, maxLng: -75.5, name: "Medellín, Colombia" },
  caracas: { minLat: 10.4, maxLat: 10.5, minLng: -67.0, maxLng: -66.8, name: "Caracas, Venezuela" },
  quito: { minLat: -0.3, maxLat: -0.1, minLng: -78.6, maxLng: -78.4, name: "Quito, Ecuador" },
  montevideo: { minLat: -34.9, maxLat: -34.8, minLng: -56.2, maxLng: -56.1, name: "Montevideo, Uruguay" },

  // === AFRICA ===
  cairo: { minLat: 30.0, maxLat: 30.1, minLng: 31.2, maxLng: 31.3, name: "Cairo, Egypt" },
  lagos: { minLat: 6.4, maxLat: 6.5, minLng: 3.3, maxLng: 3.4, name: "Lagos, Nigeria" },
  kinshasa: { minLat: -4.4, maxLat: -4.3, minLng: 15.2, maxLng: 15.4, name: "Kinshasa, DR Congo" },
  johannesburg: { minLat: -26.3, maxLat: -26.1, minLng: 27.9, maxLng: 28.1, name: "Johannesburg, South Africa" },
  capetown: { minLat: -34.0, maxLat: -33.9, minLng: 18.4, maxLng: 18.5, name: "Cape Town, South Africa" },
  durban: { minLat: -29.9, maxLat: -29.8, minLng: 30.9, maxLng: 31.1, name: "Durban, South Africa" },
  nairobi: { minLat: -1.3, maxLat: -1.2, minLng: 36.8, maxLng: 36.9, name: "Nairobi, Kenya" },
  casablanca: { minLat: 33.5, maxLat: 33.6, minLng: -7.7, maxLng: -7.5, name: "Casablanca, Morocco" },
  addisababa: { minLat: 9.0, maxLat: 9.1, minLng: 38.7, maxLng: 38.8, name: "Addis Ababa, Ethiopia" },
  accra: { minLat: 5.5, maxLat: 5.6, minLng: -0.3, maxLng: -0.1, name: "Accra, Ghana" },
  daressalaam: { minLat: -6.9, maxLat: -6.7, minLng: 39.2, maxLng: 39.3, name: "Dar es Salaam, Tanzania" },
  algiers: { minLat: 36.7, maxLat: 36.8, minLng: 3.0, maxLng: 3.1, name: "Algiers, Algeria" },

  // === COUNTRY-LEVEL REGIONS ===
  // Americas
  brazil: { minLat: -33.0, maxLat: 5.0, minLng: -74.0, maxLng: -34.0, name: "Brazil" },
  usa: { minLat: 25.0, maxLat: 49.0, minLng: -125.0, maxLng: -66.0, name: "United States" },
  unitedstates: { minLat: 25.0, maxLat: 49.0, minLng: -125.0, maxLng: -66.0, name: "United States" },

  // === ALL 50 US STATES + DC ===
  alabama: { minLat: 30.2, maxLat: 35.0, minLng: -88.5, maxLng: -84.9, name: "Alabama" },

  arizona: { minLat: 31.3, maxLat: 37.0, minLng: -114.8, maxLng: -109.0, name: "Arizona" },
  arkansas: { minLat: 33.0, maxLat: 36.5, minLng: -94.6, maxLng: -89.6, name: "Arkansas" },
  california: { minLat: 32.5, maxLat: 42.0, minLng: -124.4, maxLng: -114.1, name: "California" },
  colorado: { minLat: 37.0, maxLat: 41.0, minLng: -109.0, maxLng: -102.0, name: "Colorado" },
  connecticut: { minLat: 41.0, maxLat: 42.0, minLng: -73.7, maxLng: -71.8, name: "Connecticut" },
  delaware: { minLat: 38.5, maxLat: 39.8, minLng: -75.8, maxLng: -75.0, name: "Delaware" },
  florida: { minLat: 24.5, maxLat: 31.0, minLng: -87.6, maxLng: -80.0, name: "Florida" },
  georgiaUS: { minLat: 30.4, maxLat: 35.0, minLng: -85.6, maxLng: -80.8, name: "Georgia (US State)" },
  hawaii: { minLat: 18.9, maxLat: 22.2, minLng: -160.2, maxLng: -154.8, name: "Hawaii" },
  idaho: { minLat: 42.0, maxLat: 49.0, minLng: -117.2, maxLng: -111.0, name: "Idaho" },
  illinois: { minLat: 37.0, maxLat: 42.5, minLng: -91.5, maxLng: -87.0, name: "Illinois" },
  indiana: { minLat: 37.8, maxLat: 41.8, minLng: -88.1, maxLng: -84.8, name: "Indiana" },
  iowa: { minLat: 40.4, maxLat: 43.5, minLng: -96.6, maxLng: -90.1, name: "Iowa" },
  kansas: { minLat: 37.0, maxLat: 40.0, minLng: -102.0, maxLng: -94.6, name: "Kansas" },
  kentucky: { minLat: 36.5, maxLat: 39.1, minLng: -89.6, maxLng: -82.0, name: "Kentucky" },
  louisiana: { minLat: 29.0, maxLat: 33.0, minLng: -94.0, maxLng: -89.0, name: "Louisiana" },
  maine: { minLat: 43.1, maxLat: 47.5, minLng: -71.1, maxLng: -66.9, name: "Maine" },
  maryland: { minLat: 38.0, maxLat: 39.7, minLng: -79.5, maxLng: -75.0, name: "Maryland" },
  massachusetts: { minLat: 41.2, maxLat: 42.9, minLng: -73.5, maxLng: -69.9, name: "Massachusetts" },
  michigan: { minLat: 41.7, maxLat: 48.3, minLng: -90.4, maxLng: -82.4, name: "Michigan" },
  minnesota: { minLat: 43.5, maxLat: 49.4, minLng: -97.2, maxLng: -89.5, name: "Minnesota" },
  mississippi: { minLat: 30.2, maxLat: 35.0, minLng: -91.7, maxLng: -88.1, name: "Mississippi" },
  missouri: { minLat: 36.0, maxLat: 40.6, minLng: -95.8, maxLng: -89.1, name: "Missouri" },
  montana: { minLat: 44.4, maxLat: 49.0, minLng: -116.0, maxLng: -104.0, name: "Montana" },
  nebraska: { minLat: 40.0, maxLat: 43.0, minLng: -104.0, maxLng: -95.3, name: "Nebraska" },
  nevada: { minLat: 35.0, maxLat: 42.0, minLng: -120.0, maxLng: -114.0, name: "Nevada" },
  newhampshire: { minLat: 42.7, maxLat: 45.3, minLng: -72.6, maxLng: -70.7, name: "New Hampshire" },
  newjersey: { minLat: 38.9, maxLat: 41.4, minLng: -75.6, maxLng: -73.9, name: "New Jersey" },
  newmexico: { minLat: 31.3, maxLat: 37.0, minLng: -109.0, maxLng: -103.0, name: "New Mexico" },
  newyorkstate: { minLat: 40.5, maxLat: 45.0, minLng: -79.8, maxLng: -71.9, name: "New York State" },
  northcarolina: { minLat: 33.8, maxLat: 36.6, minLng: -84.3, maxLng: -75.5, name: "North Carolina" },
  northdakota: { minLat: 45.9, maxLat: 49.0, minLng: -104.0, maxLng: -96.6, name: "North Dakota" },
  ohio: { minLat: 38.4, maxLat: 42.0, minLng: -84.8, maxLng: -80.5, name: "Ohio" },
  oklahoma: { minLat: 33.6, maxLat: 37.0, minLng: -103.0, maxLng: -94.4, name: "Oklahoma" },
  oregon: { minLat: 42.0, maxLat: 46.3, minLng: -124.6, maxLng: -116.5, name: "Oregon" },
  pennsylvania: { minLat: 39.7, maxLat: 42.3, minLng: -80.5, maxLng: -74.7, name: "Pennsylvania" },
  rhodeisland: { minLat: 41.1, maxLat: 42.0, minLng: -71.9, maxLng: -71.1, name: "Rhode Island" },
  southcarolina: { minLat: 32.0, maxLat: 35.2, minLng: -83.4, maxLng: -78.5, name: "South Carolina" },
  southdakota: { minLat: 42.5, maxLat: 45.9, minLng: -104.1, maxLng: -96.4, name: "South Dakota" },
  tennessee: { minLat: 35.0, maxLat: 36.7, minLng: -90.3, maxLng: -81.6, name: "Tennessee" },
  texas: { minLat: 25.8, maxLat: 36.5, minLng: -106.6, maxLng: -93.5, name: "Texas" },
  utah: { minLat: 37.0, maxLat: 42.0, minLng: -114.0, maxLng: -109.0, name: "Utah" },
  vermont: { minLat: 42.7, maxLat: 45.0, minLng: -73.4, maxLng: -71.5, name: "Vermont" },
  virginia: { minLat: 36.5, maxLat: 39.5, minLng: -83.7, maxLng: -75.2, name: "Virginia" },
  washingtonstate: { minLat: 45.5, maxLat: 49.0, minLng: -124.8, maxLng: -116.9, name: "Washington State" },
  westvirginia: { minLat: 37.2, maxLat: 40.6, minLng: -82.6, maxLng: -77.7, name: "West Virginia" },
  wisconsin: { minLat: 42.5, maxLat: 47.1, minLng: -92.9, maxLng: -86.8, name: "Wisconsin" },
  wyoming: { minLat: 41.0, maxLat: 45.0, minLng: -111.0, maxLng: -104.0, name: "Wyoming" },
  dc: { minLat: 38.8, maxLat: 39.0, minLng: -77.1, maxLng: -76.9, name: "Washington, DC" },
  districtofcolumbia: { minLat: 38.8, maxLat: 39.0, minLng: -77.1, maxLng: -76.9, name: "Washington, DC" },

  mexico: { minLat: 14.5, maxLat: 32.7, minLng: -118.0, maxLng: -86.0, name: "Mexico" },
  argentina: { minLat: -55.0, maxLat: -21.8, minLng: -73.5, maxLng: -53.6, name: "Argentina" },
  chile: { minLat: -56.0, maxLat: -17.5, minLng: -76.0, maxLng: -66.4, name: "Chile" },
  colombia: { minLat: -4.2, maxLat: 12.5, minLng: -79.0, maxLng: -66.9, name: "Colombia" },
  peru: { minLat: -18.3, maxLat: -0.0, minLng: -81.3, maxLng: -68.7, name: "Peru" },
  uruguay: { minLat: -35.0, maxLat: -30.1, minLng: -58.4, maxLng: -53.1, name: "Uruguay" },
  ecuador: { minLat: -5.0, maxLat: 1.5, minLng: -81.0, maxLng: -75.2, name: "Ecuador" },

  // Europe
  france: { minLat: 41.3, maxLat: 51.1, minLng: -5.0, maxLng: 9.6, name: "France" },
  germany: { minLat: 47.3, maxLat: 55.0, minLng: 5.9, maxLng: 15.0, name: "Germany" },
  uk: { minLat: 49.9, maxLat: 60.8, minLng: -8.2, maxLng: 1.8, name: "United Kingdom" },
  unitedkingdom: { minLat: 49.9, maxLat: 60.8, minLng: -8.2, maxLng: 1.8, name: "United Kingdom" },
  spain: { minLat: 36.0, maxLat: 43.8, minLng: -9.3, maxLng: 4.3, name: "Spain" },
  italy: { minLat: 36.6, maxLat: 47.1, minLng: 6.6, maxLng: 18.5, name: "Italy" },
  netherlands: { minLat: 50.8, maxLat: 53.5, minLng: 3.4, maxLng: 7.2, name: "Netherlands" },
  belgium: { minLat: 49.5, maxLat: 51.5, minLng: 2.5, maxLng: 6.4, name: "Belgium" },
  switzerland: { minLat: 45.8, maxLat: 47.8, minLng: 5.9, maxLng: 10.5, name: "Switzerland" },
  sweden: { minLat: 55.3, maxLat: 69.0, minLng: 11.0, maxLng: 24.2, name: "Sweden" },
  norway: { minLat: 58.0, maxLat: 71.2, minLng: 4.5, maxLng: 31.0, name: "Norway" },
  denmark: { minLat: 54.6, maxLat: 57.7, minLng: 8.1, maxLng: 15.2, name: "Denmark" },
  finland: { minLat: 59.8, maxLat: 70.1, minLng: 20.5, maxLng: 31.6, name: "Finland" },
  poland: { minLat: 49.0, maxLat: 54.8, minLng: 14.1, maxLng: 24.1, name: "Poland" },
  austria: { minLat: 46.4, maxLat: 49.0, minLng: 9.5, maxLng: 17.2, name: "Austria" },
  czechrepublic: { minLat: 48.5, maxLat: 51.0, minLng: 12.1, maxLng: 18.9, name: "Czech Republic" },
  czechia: { minLat: 48.5, maxLat: 51.0, minLng: 12.1, maxLng: 18.9, name: "Czech Republic" },
  portugal: { minLat: 36.9, maxLat: 42.2, minLng: -9.5, maxLng: -6.2, name: "Portugal" },
  greece: { minLat: 34.8, maxLat: 41.7, minLng: 19.4, maxLng: 28.2, name: "Greece" },
  ireland: { minLat: 51.4, maxLat: 55.4, minLng: -10.5, maxLng: -6.0, name: "Ireland" },
  hungary: { minLat: 45.7, maxLat: 48.6, minLng: 16.1, maxLng: 22.9, name: "Hungary" },
  romania: { minLat: 43.6, maxLat: 48.3, minLng: 20.3, maxLng: 29.7, name: "Romania" },
  croatia: { minLat: 42.4, maxLat: 46.5, minLng: 13.5, maxLng: 19.4, name: "Croatia" },
  slovakia: { minLat: 47.7, maxLat: 49.6, minLng: 16.8, maxLng: 22.6, name: "Slovakia" },

  // Asia
  japan: { minLat: 24.0, maxLat: 45.5, minLng: 123.0, maxLng: 154.0, name: "Japan" },
  southkorea: { minLat: 33.0, maxLat: 38.6, minLng: 124.6, maxLng: 131.9, name: "South Korea" },
  korea: { minLat: 33.0, maxLat: 38.6, minLng: 124.6, maxLng: 131.9, name: "South Korea" },
  thailand: { minLat: 5.6, maxLat: 20.5, minLng: 97.3, maxLng: 105.6, name: "Thailand" },
  taiwan: { minLat: 21.9, maxLat: 25.3, minLng: 120.0, maxLng: 122.0, name: "Taiwan" },
  uae: { minLat: 22.6, maxLat: 26.1, minLng: 51.5, maxLng: 56.4, name: "United Arab Emirates" },
  unitedarabemirates: { minLat: 22.6, maxLat: 26.1, minLng: 51.5, maxLng: 56.4, name: "United Arab Emirates" },
  israel: { minLat: 29.5, maxLat: 33.3, minLng: 34.3, maxLng: 35.9, name: "Israel" },
  turkey: { minLat: 36.0, maxLat: 42.0, minLng: 26.0, maxLng: 45.0, name: "Turkey" },
  india: { minLat: 8.0, maxLat: 35.5, minLng: 68.2, maxLng: 97.4, name: "India" },
  philippines: { minLat: 4.6, maxLat: 21.0, minLng: 116.9, maxLng: 126.6, name: "Philippines" },
  malaysia: { minLat: 0.9, maxLat: 7.4, minLng: 99.6, maxLng: 119.3, name: "Malaysia" },
  indonesia: { minLat: -11.0, maxLat: 6.0, minLng: 95.0, maxLng: 141.0, name: "Indonesia" },
  jordan: { minLat: 29.2, maxLat: 33.4, minLng: 34.9, maxLng: 39.3, name: "Jordan" },
  kyrgyzstan: { minLat: 39.2, maxLat: 43.2, minLng: 69.3, maxLng: 80.3, name: "Kyrgyzstan" },

  // === RUSSIA & SIBERIA ===
  russia: { minLat: 41.2, maxLat: 81.9, minLng: 19.6, maxLng: 180.0, name: "Russia" },
  siberia: { minLat: 50.0, maxLat: 77.0, minLng: 60.0, maxLng: 170.0, name: "Siberia, Russia" },
  moscow: { minLat: 55.6, maxLat: 55.85, minLng: 37.4, maxLng: 37.8, name: "Moscow, Russia" },
  stpetersburg: { minLat: 59.85, maxLat: 60.0, minLng: 30.2, maxLng: 30.5, name: "St. Petersburg, Russia" },
  novosibirsk: { minLat: 54.95, maxLat: 55.1, minLng: 82.85, maxLng: 83.1, name: "Novosibirsk, Russia" },
  yekaterinburg: { minLat: 56.78, maxLat: 56.9, minLng: 60.5, maxLng: 60.7, name: "Yekaterinburg, Russia" },
  vladivostok: { minLat: 43.1, maxLat: 43.2, minLng: 131.85, maxLng: 132.0, name: "Vladivostok, Russia" },
  krasnoyarsk: { minLat: 55.98, maxLat: 56.08, minLng: 92.8, maxLng: 93.0, name: "Krasnoyarsk, Russia" },
  irkutsk: { minLat: 52.25, maxLat: 52.35, minLng: 104.25, maxLng: 104.4, name: "Irkutsk, Russia" },
  yakutsk: { minLat: 62.0, maxLat: 62.08, minLng: 129.7, maxLng: 129.85, name: "Yakutsk, Russia" },
  murmansk: { minLat: 68.95, maxLat: 69.0, minLng: 33.05, maxLng: 33.15, name: "Murmansk, Russia" },
  arkhangelsk: { minLat: 64.52, maxLat: 64.58, minLng: 40.5, maxLng: 40.6, name: "Arkhangelsk, Russia" },
  magadan: { minLat: 59.55, maxLat: 59.6, minLng: 150.75, maxLng: 150.85, name: "Magadan, Russia" },
  petropavlovsk: { minLat: 53.0, maxLat: 53.08, minLng: 158.6, maxLng: 158.7, name: "Petropavlovsk-Kamchatsky, Russia" },
  norilsk: { minLat: 69.33, maxLat: 69.38, minLng: 88.18, maxLng: 88.25, name: "Norilsk, Russia" },
  surgut: { minLat: 61.24, maxLat: 61.28, minLng: 73.38, maxLng: 73.45, name: "Surgut, Russia" },
  nizhnevartovsk: { minLat: 60.93, maxLat: 60.97, minLng: 76.55, maxLng: 76.62, name: "Nizhnevartovsk, Russia" },
  tomsk: { minLat: 56.48, maxLat: 56.52, minLng: 84.95, maxLng: 85.05, name: "Tomsk, Russia" },
  omsk: { minLat: 54.95, maxLat: 55.02, minLng: 73.35, maxLng: 73.45, name: "Omsk, Russia" },
  khabarovsk: { minLat: 48.45, maxLat: 48.55, minLng: 135.05, maxLng: 135.15, name: "Khabarovsk, Russia" },
  yuzhnosakhalinsk: { minLat: 46.95, maxLat: 47.0, minLng: 142.72, maxLng: 142.78, name: "Yuzhno-Sakhalinsk, Russia" },
  anadyr: { minLat: 64.73, maxLat: 64.75, minLng: 177.5, maxLng: 177.55, name: "Anadyr, Russia" },
  tiksi: { minLat: 71.63, maxLat: 71.66, minLng: 128.85, maxLng: 128.9, name: "Tiksi, Russia" },
  provideniya: { minLat: 64.42, maxLat: 64.45, minLng: -173.25, maxLng: -173.2, name: "Provideniya, Russia" },
  pevek: { minLat: 69.7, maxLat: 69.72, minLng: 170.3, maxLng: 170.35, name: "Pevek, Russia" },

  // === ICELAND ===
  iceland: { minLat: 63.3, maxLat: 66.5, minLng: -24.5, maxLng: -13.5, name: "Iceland" },
  reykjavik: { minLat: 64.1, maxLat: 64.18, minLng: -22.0, maxLng: -21.85, name: "Reykjavik, Iceland" },
  akureyri: { minLat: 65.68, maxLat: 65.7, minLng: -18.12, maxLng: -18.08, name: "Akureyri, Iceland" },
  husavik: { minLat: 66.04, maxLat: 66.06, minLng: -17.35, maxLng: -17.32, name: "Husavik, Iceland" },
  vik: { minLat: 63.41, maxLat: 63.43, minLng: -19.02, maxLng: -18.98, name: "Vik, Iceland" },
  hofn: { minLat: 64.25, maxLat: 64.27, minLng: -15.22, maxLng: -15.18, name: "Hofn, Iceland" },
  egilsstadir: { minLat: 65.26, maxLat: 65.28, minLng: -14.42, maxLng: -14.38, name: "Egilsstadir, Iceland" },
  isafjordur: { minLat: 66.07, maxLat: 66.08, minLng: -23.15, maxLng: -23.1, name: "Isafjordur, Iceland" },

  // === GREENLAND ===
  greenland: { minLat: 59.8, maxLat: 83.6, minLng: -73.0, maxLng: -11.3, name: "Greenland" },
  nuuk: { minLat: 64.17, maxLat: 64.2, minLng: -51.75, maxLng: -51.7, name: "Nuuk, Greenland" },
  ilulissat: { minLat: 69.21, maxLat: 69.23, minLng: -51.12, maxLng: -51.08, name: "Ilulissat, Greenland" },
  sisimiut: { minLat: 66.93, maxLat: 66.95, minLng: -53.68, maxLng: -53.65, name: "Sisimiut, Greenland" },
  qaqortoq: { minLat: 60.72, maxLat: 60.73, minLng: -46.05, maxLng: -46.02, name: "Qaqortoq, Greenland" },
  tasiilaq: { minLat: 65.61, maxLat: 65.62, minLng: -37.65, maxLng: -37.62, name: "Tasiilaq, Greenland" },

  // === SVALBARD (NORWAY) ===
  svalbard: { minLat: 76.5, maxLat: 80.8, minLng: 10.5, maxLng: 34.0, name: "Svalbard, Norway" },
  longyearbyen: { minLat: 78.21, maxLat: 78.23, minLng: 15.62, maxLng: 15.68, name: "Longyearbyen, Svalbard" },
  nyalesund: { minLat: 78.92, maxLat: 78.93, minLng: 11.93, maxLng: 11.95, name: "Ny-Alesund, Svalbard" },
  barentsburg: { minLat: 78.06, maxLat: 78.07, minLng: 14.22, maxLng: 14.25, name: "Barentsburg, Svalbard" },

  // === FAROE ISLANDS ===
  faroeislands: { minLat: 61.4, maxLat: 62.4, minLng: -7.7, maxLng: -6.2, name: "Faroe Islands" },
  torshavn: { minLat: 62.0, maxLat: 62.02, minLng: -6.78, maxLng: -6.75, name: "Torshavn, Faroe Islands" },
  klaksvik: { minLat: 62.22, maxLat: 62.24, minLng: -6.6, maxLng: -6.57, name: "Klaksvik, Faroe Islands" },

  // === NORTHERN FINLAND ===
  rovaniemi: { minLat: 66.48, maxLat: 66.52, minLng: 25.7, maxLng: 25.8, name: "Rovaniemi, Finland" },
  oulu: { minLat: 65.0, maxLat: 65.05, minLng: 25.45, maxLng: 25.52, name: "Oulu, Finland" },
  tromso: { minLat: 69.64, maxLat: 69.68, minLng: 18.95, maxLng: 19.0, name: "Tromso, Norway" },
  kiruna: { minLat: 67.85, maxLat: 67.87, minLng: 20.22, maxLng: 20.27, name: "Kiruna, Sweden" },
  hammerfest: { minLat: 70.66, maxLat: 70.68, minLng: 23.67, maxLng: 23.7, name: "Hammerfest, Norway" },
  altafinmark: { minLat: 69.97, maxLat: 69.98, minLng: 23.27, maxLng: 23.3, name: "Alta, Norway" },
  bodo: { minLat: 67.28, maxLat: 67.3, minLng: 14.4, maxLng: 14.45, name: "Bodo, Norway" },
  narvik: { minLat: 68.43, maxLat: 68.45, minLng: 17.42, maxLng: 17.45, name: "Narvik, Norway" },
  lofoten: { minLat: 68.1, maxLat: 68.4, minLng: 13.5, maxLng: 14.5, name: "Lofoten Islands, Norway" },

  // === ANTARCTIC & SUB-ANTARCTIC ===
  antarctica: { minLat: -90.0, maxLat: -60.0, minLng: -180.0, maxLng: 180.0, name: "Antarctica" },
  southgeorgia: { minLat: -54.9, maxLat: -53.9, minLng: -38.1, maxLng: -35.7, name: "South Georgia Island" },
  falklandislands: { minLat: -52.5, maxLat: -51.0, minLng: -61.5, maxLng: -57.5, name: "Falkland Islands" },
  stanleyfi: { minLat: -51.7, maxLat: -51.68, minLng: -57.88, maxLng: -57.85, name: "Stanley, Falkland Islands" },
  ushuaia: { minLat: -54.82, maxLat: -54.78, minLng: -68.35, maxLng: -68.3, name: "Ushuaia, Argentina" },
  puntaarenas: { minLat: -53.18, maxLat: -53.12, minLng: -70.95, maxLng: -70.88, name: "Punta Arenas, Chile" },
  mongolia: { minLat: 41.6, maxLat: 52.1, minLng: 87.7, maxLng: 119.9, name: "Mongolia" },

  // Oceania
  australia: { minLat: -43.6, maxLat: -10.0, minLng: 113.0, maxLng: 154.0, name: "Australia" },
  newzealand: { minLat: -47.3, maxLat: -34.4, minLng: 166.4, maxLng: 178.6, name: "New Zealand" },

  // === AUSTRALIAN ISLANDS & COASTAL ===
  whitsundays: { minLat: -20.5, maxLat: -20.0, minLng: 148.8, maxLng: 149.1, name: "Whitsunday Islands, Australia" },
  whitesundays: { minLat: -20.5, maxLat: -20.0, minLng: 148.8, maxLng: 149.1, name: "Whitsunday Islands, Australia" },
  whitsundayislands: { minLat: -20.5, maxLat: -20.0, minLng: 148.8, maxLng: 149.1, name: "Whitsunday Islands, Australia" },
  hamiltonisland: { minLat: -20.37, maxLat: -20.32, minLng: 148.94, maxLng: 148.98, name: "Hamilton Island, Australia" },
  airliebeach: { minLat: -20.28, maxLat: -20.25, minLng: 148.7, maxLng: 148.73, name: "Airlie Beach, Australia" },
  greatbarrierreef: { minLat: -18.3, maxLat: -14.5, minLng: 145.5, maxLng: 147.5, name: "Great Barrier Reef, Australia" },
  fraserIsland: { minLat: -25.5, maxLat: -24.7, minLng: 153.0, maxLng: 153.4, name: "Fraser Island, Australia" },
  kangarooisland: { minLat: -36.1, maxLat: -35.6, minLng: 136.5, maxLng: 138.0, name: "Kangaroo Island, Australia" },
  phillipIsland: { minLat: -38.55, maxLat: -38.4, minLng: 145.1, maxLng: 145.4, name: "Phillip Island, Australia" },
  rottnestisland: { minLat: -32.02, maxLat: -31.98, minLng: 115.48, maxLng: 115.55, name: "Rottnest Island, Australia" },
  lordhoweisland: { minLat: -31.6, maxLat: -31.5, minLng: 159.0, maxLng: 159.1, name: "Lord Howe Island, Australia" },
  tasmania: { minLat: -43.6, maxLat: -40.6, minLng: 144.5, maxLng: 148.5, name: "Tasmania, Australia" },

  cairns: { minLat: -16.95, maxLat: -16.88, minLng: 145.73, maxLng: 145.8, name: "Cairns, Australia" },
  portdouglas: { minLat: -16.5, maxLat: -16.48, minLng: 145.45, maxLng: 145.47, name: "Port Douglas, Australia" },
  byronbay: { minLat: -28.66, maxLat: -28.63, minLng: 153.6, maxLng: 153.63, name: "Byron Bay, Australia" },
  noosa: { minLat: -26.42, maxLat: -26.38, minLng: 153.05, maxLng: 153.1, name: "Noosa, Australia" },

  // === NEW ZEALAND ISLANDS & REGIONS ===
  northislandnz: { minLat: -41.5, maxLat: -34.4, minLng: 172.5, maxLng: 178.6, name: "North Island, New Zealand" },
  southislandnz: { minLat: -47.3, maxLat: -40.4, minLng: 166.4, maxLng: 174.5, name: "South Island, New Zealand" },
  waihekeisland: { minLat: -36.82, maxLat: -36.75, minLng: 174.98, maxLng: 175.15, name: "Waiheke Island, New Zealand" },
  stewartisland: { minLat: -47.2, maxLat: -46.8, minLng: 167.3, maxLng: 168.2, name: "Stewart Island, New Zealand" },
  queenstown: { minLat: -45.05, maxLat: -45.0, minLng: 168.65, maxLng: 168.7, name: "Queenstown, New Zealand" },
  milfordsound: { minLat: -44.68, maxLat: -44.6, minLng: 167.85, maxLng: 167.95, name: "Milford Sound, New Zealand" },
  bayofislands: { minLat: -35.3, maxLat: -35.1, minLng: 174.0, maxLng: 174.2, name: "Bay of Islands, New Zealand" },

  // === PACIFIC ISLANDS ===
  fiji: { minLat: -21.0, maxLat: -12.5, minLng: 177.0, maxLng: -179.0, name: "Fiji" },
  tahiti: { minLat: -17.9, maxLat: -17.5, minLng: -149.9, maxLng: -149.1, name: "Tahiti" },
  borabora: { minLat: -16.55, maxLat: -16.45, minLng: -151.8, maxLng: -151.7, name: "Bora Bora, French Polynesia" },
  moorea: { minLat: -17.6, maxLat: -17.45, minLng: -150.0, maxLng: -149.75, name: "Moorea, French Polynesia" },
  cookislands: { minLat: -22.0, maxLat: -8.9, minLng: -165.8, maxLng: -157.3, name: "Cook Islands" },
  rarotonga: { minLat: -21.28, maxLat: -21.18, minLng: -159.85, maxLng: -159.7, name: "Rarotonga, Cook Islands" },
  samoa: { minLat: -14.1, maxLat: -13.4, minLng: -172.8, maxLng: -171.4, name: "Samoa" },
  tonga: { minLat: -22.3, maxLat: -15.6, minLng: -176.2, maxLng: -173.7, name: "Tonga" },
  vanuatu: { minLat: -20.2, maxLat: -13.1, minLng: 166.5, maxLng: 170.2, name: "Vanuatu" },
  newcaledonia: { minLat: -22.7, maxLat: -20.0, minLng: 163.6, maxLng: 168.1, name: "New Caledonia" },
  guam: { minLat: 13.2, maxLat: 13.7, minLng: 144.6, maxLng: 145.0, name: "Guam" },
  palau: { minLat: 2.8, maxLat: 8.1, minLng: 131.1, maxLng: 134.7, name: "Palau" },
  micronesia: { minLat: 1.0, maxLat: 10.1, minLng: 137.4, maxLng: 163.0, name: "Micronesia" },
  marshallislands: { minLat: 4.6, maxLat: 14.6, minLng: 160.8, maxLng: 172.0, name: "Marshall Islands" },
  solomonislands: { minLat: -11.9, maxLat: -5.3, minLng: 155.5, maxLng: 170.2, name: "Solomon Islands" },
  papuanewguinea: { minLat: -11.7, maxLat: -0.9, minLng: 140.8, maxLng: 155.9, name: "Papua New Guinea" },

  // === MALDIVES & INDIAN OCEAN ISLANDS ===
  maldives: { minLat: -0.7, maxLat: 7.1, minLng: 72.7, maxLng: 73.8, name: "Maldives" },
  male: { minLat: 4.16, maxLat: 4.2, minLng: 73.48, maxLng: 73.52, name: "Male, Maldives" },
  seychelles: { minLat: -10.2, maxLat: -3.7, minLng: 46.2, maxLng: 56.3, name: "Seychelles" },
  mauritius: { minLat: -20.5, maxLat: -19.97, minLng: 57.3, maxLng: 57.8, name: "Mauritius" },
  reunion: { minLat: -21.4, maxLat: -20.9, minLng: 55.2, maxLng: 55.8, name: "Reunion" },
  madagascar: { minLat: -25.6, maxLat: -11.9, minLng: 43.2, maxLng: 50.5, name: "Madagascar" },
  zanzibar: { minLat: -6.5, maxLat: -5.7, minLng: 39.1, maxLng: 39.6, name: "Zanzibar, Tanzania" },

  // === GREEK ISLANDS ===
  santorini: { minLat: 36.35, maxLat: 36.47, minLng: 25.35, maxLng: 25.5, name: "Santorini, Greece" },
  mykonos: { minLat: 37.42, maxLat: 37.5, minLng: 25.3, maxLng: 25.42, name: "Mykonos, Greece" },
  crete: { minLat: 35.0, maxLat: 35.7, minLng: 23.5, maxLng: 26.3, name: "Crete, Greece" },
  rhodes: { minLat: 35.9, maxLat: 36.5, minLng: 27.7, maxLng: 28.3, name: "Rhodes, Greece" },
  corfu: { minLat: 39.4, maxLat: 39.8, minLng: 19.7, maxLng: 20.2, name: "Corfu, Greece" },
  zakynthos: { minLat: 37.65, maxLat: 37.9, minLng: 20.7, maxLng: 20.95, name: "Zakynthos, Greece" },
  kos: { minLat: 36.75, maxLat: 36.9, minLng: 26.9, maxLng: 27.15, name: "Kos, Greece" },
  naxos: { minLat: 36.9, maxLat: 37.15, minLng: 25.35, maxLng: 25.6, name: "Naxos, Greece" },
  paros: { minLat: 36.97, maxLat: 37.15, minLng: 25.1, maxLng: 25.3, name: "Paros, Greece" },

  // === SPANISH ISLANDS ===
  mallorca: { minLat: 39.3, maxLat: 39.95, minLng: 2.3, maxLng: 3.5, name: "Mallorca, Spain" },
  ibiza: { minLat: 38.85, maxLat: 39.1, minLng: 1.2, maxLng: 1.65, name: "Ibiza, Spain" },
  tenerife: { minLat: 28.0, maxLat: 28.6, minLng: -16.9, maxLng: -16.1, name: "Tenerife, Canary Islands" },
  grancanaria: { minLat: 27.75, maxLat: 28.2, minLng: -15.85, maxLng: -15.35, name: "Gran Canaria, Canary Islands" },
  lanzarote: { minLat: 28.8, maxLat: 29.2, minLng: -13.9, maxLng: -13.4, name: "Lanzarote, Canary Islands" },
  fuerteventura: { minLat: 28.0, maxLat: 28.75, minLng: -14.5, maxLng: -13.8, name: "Fuerteventura, Canary Islands" },

  // === ITALIAN ISLANDS ===
  sicily: { minLat: 36.6, maxLat: 38.3, minLng: 12.4, maxLng: 15.7, name: "Sicily, Italy" },
  sardinia: { minLat: 38.85, maxLat: 41.3, minLng: 8.1, maxLng: 9.85, name: "Sardinia, Italy" },
  capri: { minLat: 40.53, maxLat: 40.57, minLng: 14.2, maxLng: 14.28, name: "Capri, Italy" },
  ischia: { minLat: 40.7, maxLat: 40.78, minLng: 13.85, maxLng: 14.0, name: "Ischia, Italy" },

  // === SOUTHEAST ASIAN ISLANDS ===
  bali: { minLat: -8.85, maxLat: -8.0, minLng: 114.4, maxLng: 115.7, name: "Bali, Indonesia" },
  phuket: { minLat: 7.75, maxLat: 8.2, minLng: 98.25, maxLng: 98.45, name: "Phuket, Thailand" },
  kohsamui: { minLat: 9.4, maxLat: 9.6, minLng: 99.9, maxLng: 100.1, name: "Koh Samui, Thailand" },
  langkawi: { minLat: 6.2, maxLat: 6.5, minLng: 99.6, maxLng: 99.9, name: "Langkawi, Malaysia" },
  boracay: { minLat: 11.95, maxLat: 12.0, minLng: 121.9, maxLng: 121.95, name: "Boracay, Philippines" },
  palawan: { minLat: 8.5, maxLat: 12.0, minLng: 117.2, maxLng: 119.5, name: "Palawan, Philippines" },
  elnido: { minLat: 11.15, maxLat: 11.22, minLng: 119.38, maxLng: 119.42, name: "El Nido, Philippines" },

  // === CARIBBEAN ISLANDS ===
  stlucia: { minLat: 13.7, maxLat: 14.1, minLng: -61.1, maxLng: -60.85, name: "St. Lucia" },
  antiguaandbarbuda: { minLat: 16.95, maxLat: 17.75, minLng: -62.0, maxLng: -61.65, name: "Antigua and Barbuda" },
  stmaarten: { minLat: 18.0, maxLat: 18.07, minLng: -63.15, maxLng: -63.0, name: "St. Maarten" },
  turksandcaicos: { minLat: 21.15, maxLat: 22.0, minLng: -72.5, maxLng: -71.1, name: "Turks and Caicos" },
  grenada: { minLat: 11.98, maxLat: 12.25, minLng: -61.8, maxLng: -61.58, name: "Grenada" },
  stvincent: { minLat: 12.95, maxLat: 13.4, minLng: -61.35, maxLng: -61.1, name: "St. Vincent and the Grenadines" },
  dominica: { minLat: 15.2, maxLat: 15.65, minLng: -61.5, maxLng: -61.25, name: "Dominica" },
  martinique: { minLat: 14.38, maxLat: 14.88, minLng: -61.25, maxLng: -60.8, name: "Martinique" },
  guadeloupe: { minLat: 15.85, maxLat: 16.55, minLng: -61.85, maxLng: -61.15, name: "Guadeloupe" },

  // === ATLANTIC ISLANDS ===
  azores: { minLat: 36.9, maxLat: 39.7, minLng: -31.3, maxLng: -25.0, name: "Azores, Portugal" },
  madeira: { minLat: 32.6, maxLat: 32.9, minLng: -17.3, maxLng: -16.6, name: "Madeira, Portugal" },
  capeverde: { minLat: 14.8, maxLat: 17.2, minLng: -25.4, maxLng: -22.7, name: "Cape Verde" },

  // Africa
  southafrica: { minLat: -34.8, maxLat: -22.1, minLng: 16.5, maxLng: 32.9, name: "South Africa" },
  botswana: { minLat: -26.9, maxLat: -17.8, minLng: 20.0, maxLng: 29.4, name: "Botswana" },
  kenya: { minLat: -4.7, maxLat: 4.6, minLng: 33.9, maxLng: 41.9, name: "Kenya" },
  tunisia: { minLat: 30.2, maxLat: 37.5, minLng: 7.5, maxLng: 11.6, name: "Tunisia" },
  morocco: { minLat: 27.7, maxLat: 35.9, minLng: -13.2, maxLng: -1.0, name: "Morocco" },
  senegal: { minLat: 12.3, maxLat: 16.7, minLng: -17.5, maxLng: -11.4, name: "Senegal" },
  ghana: { minLat: 4.7, maxLat: 11.2, minLng: -3.3, maxLng: 1.2, name: "Ghana" },
  uganda: { minLat: -1.5, maxLat: 4.2, minLng: 29.6, maxLng: 35.0, name: "Uganda" },
  eswatini: { minLat: -27.3, maxLat: -25.7, minLng: 30.8, maxLng: 32.1, name: "Eswatini" },
  lesotho: { minLat: -30.7, maxLat: -28.6, minLng: 27.0, maxLng: 29.5, name: "Lesotho" },
  nigeria: { minLat: 4.3, maxLat: 13.9, minLng: 2.7, maxLng: 14.7, name: "Nigeria" },

  // === ADDITIONAL COUNTRIES - AMERICAS ===
  // Central America
  guatemala: { minLat: 13.7, maxLat: 17.8, minLng: -92.2, maxLng: -88.2, name: "Guatemala" },
  honduras: { minLat: 12.9, maxLat: 16.5, minLng: -89.4, maxLng: -83.1, name: "Honduras" },
  elsalvador: { minLat: 13.2, maxLat: 14.5, minLng: -90.1, maxLng: -87.7, name: "El Salvador" },
  nicaragua: { minLat: 10.7, maxLat: 15.0, minLng: -87.7, maxLng: -82.6, name: "Nicaragua" },
  costarica: { minLat: 8.0, maxLat: 11.2, minLng: -85.9, maxLng: -82.6, name: "Costa Rica" },
  panama: { minLat: 7.2, maxLat: 9.6, minLng: -83.0, maxLng: -77.2, name: "Panama" },
  belize: { minLat: 15.9, maxLat: 18.5, minLng: -89.2, maxLng: -87.8, name: "Belize" },

  // Caribbean
  cuba: { minLat: 19.8, maxLat: 23.2, minLng: -85.0, maxLng: -74.1, name: "Cuba" },
  dominicanrepublic: { minLat: 17.5, maxLat: 19.9, minLng: -72.0, maxLng: -68.3, name: "Dominican Republic" },
  puertorico: { minLat: 17.9, maxLat: 18.5, minLng: -67.3, maxLng: -65.6, name: "Puerto Rico" },
  jamaica: { minLat: 17.7, maxLat: 18.5, minLng: -78.4, maxLng: -76.2, name: "Jamaica" },
  trinidadandtobago: { minLat: 10.0, maxLat: 11.3, minLng: -61.9, maxLng: -60.5, name: "Trinidad and Tobago" },
  bahamas: { minLat: 20.9, maxLat: 27.3, minLng: -80.5, maxLng: -72.7, name: "Bahamas" },
  barbados: { minLat: 13.0, maxLat: 13.3, minLng: -59.7, maxLng: -59.4, name: "Barbados" },
  haiti: { minLat: 18.0, maxLat: 20.1, minLng: -74.5, maxLng: -71.6, name: "Haiti" },
  curacao: { minLat: 12.0, maxLat: 12.4, minLng: -69.2, maxLng: -68.7, name: "Curacao" },
  aruba: { minLat: 12.4, maxLat: 12.6, minLng: -70.1, maxLng: -69.9, name: "Aruba" },
  bermuda: { minLat: 32.2, maxLat: 32.4, minLng: -64.9, maxLng: -64.6, name: "Bermuda" },
  caymanislands: { minLat: 19.2, maxLat: 19.8, minLng: -81.4, maxLng: -79.7, name: "Cayman Islands" },
  usvirginislands: { minLat: 17.7, maxLat: 18.4, minLng: -65.1, maxLng: -64.6, name: "US Virgin Islands" },

  // More South America
  venezuela: { minLat: 0.6, maxLat: 12.2, minLng: -73.4, maxLng: -59.8, name: "Venezuela" },
  paraguay: { minLat: -27.6, maxLat: -19.3, minLng: -62.6, maxLng: -54.3, name: "Paraguay" },
  bolivia: { minLat: -22.9, maxLat: -9.7, minLng: -69.6, maxLng: -57.5, name: "Bolivia" },
  guyana: { minLat: 1.2, maxLat: 8.6, minLng: -61.4, maxLng: -56.5, name: "Guyana" },
  suriname: { minLat: 1.8, maxLat: 6.0, minLng: -58.1, maxLng: -53.9, name: "Suriname" },
  frenchguiana: { minLat: 2.1, maxLat: 5.8, minLng: -54.6, maxLng: -51.6, name: "French Guiana" },

  // === ADDITIONAL COUNTRIES - EUROPE ===
  // Baltic States
  estonia: { minLat: 57.5, maxLat: 59.7, minLng: 21.8, maxLng: 28.2, name: "Estonia" },
  latvia: { minLat: 55.7, maxLat: 58.1, minLng: 20.9, maxLng: 28.2, name: "Latvia" },
  lithuania: { minLat: 53.9, maxLat: 56.4, minLng: 20.9, maxLng: 26.8, name: "Lithuania" },

  // Balkans & Eastern Europe
  serbia: { minLat: 42.2, maxLat: 46.2, minLng: 18.8, maxLng: 23.0, name: "Serbia" },
  bosnia: { minLat: 42.6, maxLat: 45.3, minLng: 15.7, maxLng: 19.6, name: "Bosnia and Herzegovina" },
  bosniaandherzegovina: { minLat: 42.6, maxLat: 45.3, minLng: 15.7, maxLng: 19.6, name: "Bosnia and Herzegovina" },
  montenegro: { minLat: 41.9, maxLat: 43.6, minLng: 18.4, maxLng: 20.4, name: "Montenegro" },
  northmacedonia: { minLat: 40.9, maxLat: 42.4, minLng: 20.5, maxLng: 23.0, name: "North Macedonia" },
  macedonia: { minLat: 40.9, maxLat: 42.4, minLng: 20.5, maxLng: 23.0, name: "North Macedonia" },
  albania: { minLat: 39.6, maxLat: 42.7, minLng: 19.3, maxLng: 21.1, name: "Albania" },
  kosovo: { minLat: 42.0, maxLat: 43.3, minLng: 20.0, maxLng: 21.8, name: "Kosovo" },
  slovenia: { minLat: 45.4, maxLat: 46.9, minLng: 13.4, maxLng: 16.6, name: "Slovenia" },
  bulgaria: { minLat: 41.2, maxLat: 44.2, minLng: 22.4, maxLng: 28.6, name: "Bulgaria" },

  // Eastern Europe
  ukraine: { minLat: 44.4, maxLat: 52.4, minLng: 22.1, maxLng: 40.2, name: "Ukraine" },
  belarus: { minLat: 51.3, maxLat: 56.2, minLng: 23.2, maxLng: 32.8, name: "Belarus" },
  moldova: { minLat: 45.5, maxLat: 48.5, minLng: 26.6, maxLng: 30.2, name: "Moldova" },

  // Small European States
  luxembourg: { minLat: 49.4, maxLat: 50.2, minLng: 5.7, maxLng: 6.5, name: "Luxembourg" },
  malta: { minLat: 35.8, maxLat: 36.1, minLng: 14.2, maxLng: 14.6, name: "Malta" },
  cyprus: { minLat: 34.6, maxLat: 35.7, minLng: 32.3, maxLng: 34.6, name: "Cyprus" },
  andorra: { minLat: 42.4, maxLat: 42.7, minLng: 1.4, maxLng: 1.8, name: "Andorra" },
  monaco: { minLat: 43.7, maxLat: 43.8, minLng: 7.4, maxLng: 7.5, name: "Monaco" },
  liechtenstein: { minLat: 47.0, maxLat: 47.3, minLng: 9.5, maxLng: 9.6, name: "Liechtenstein" },
  sanmarino: { minLat: 43.9, maxLat: 43.99, minLng: 12.4, maxLng: 12.5, name: "San Marino" },
  vaticancity: { minLat: 41.9, maxLat: 41.91, minLng: 12.45, maxLng: 12.46, name: "Vatican City" },
  gibraltar: { minLat: 36.1, maxLat: 36.16, minLng: -5.37, maxLng: -5.33, name: "Gibraltar" },

  // === ADDITIONAL COUNTRIES - ASIA ===
  // Central Asia
  kazakhstan: { minLat: 40.6, maxLat: 55.4, minLng: 46.5, maxLng: 87.3, name: "Kazakhstan" },
  uzbekistan: { minLat: 37.2, maxLat: 45.6, minLng: 56.0, maxLng: 73.1, name: "Uzbekistan" },
  turkmenistan: { minLat: 35.1, maxLat: 42.8, minLng: 52.4, maxLng: 66.7, name: "Turkmenistan" },
  tajikistan: { minLat: 36.7, maxLat: 41.0, minLng: 67.4, maxLng: 75.2, name: "Tajikistan" },
  afghanistan: { minLat: 29.4, maxLat: 38.5, minLng: 60.5, maxLng: 75.0, name: "Afghanistan" },

  // Caucasus
  azerbaijan: { minLat: 38.4, maxLat: 41.9, minLng: 44.8, maxLng: 50.4, name: "Azerbaijan" },
  armenia: { minLat: 38.8, maxLat: 41.3, minLng: 43.4, maxLng: 46.6, name: "Armenia" },
  georgia: { minLat: 41.1, maxLat: 43.6, minLng: 40.0, maxLng: 46.7, name: "Georgia" },

  // Southeast Asia
  vietnam: { minLat: 8.6, maxLat: 23.4, minLng: 102.1, maxLng: 109.5, name: "Vietnam" },
  cambodia: { minLat: 9.9, maxLat: 14.7, minLng: 102.3, maxLng: 107.6, name: "Cambodia" },
  laos: { minLat: 13.9, maxLat: 22.5, minLng: 100.1, maxLng: 107.7, name: "Laos" },
  myanmar: { minLat: 9.8, maxLat: 28.5, minLng: 92.2, maxLng: 101.2, name: "Myanmar" },
  brunei: { minLat: 4.0, maxLat: 5.1, minLng: 114.1, maxLng: 115.4, name: "Brunei" },
  timorleste: { minLat: -9.5, maxLat: -8.1, minLng: 124.0, maxLng: 127.3, name: "Timor-Leste" },

  // South Asia
  bangladesh: { minLat: 20.7, maxLat: 26.6, minLng: 88.0, maxLng: 92.7, name: "Bangladesh" },
  srilanka: { minLat: 5.9, maxLat: 9.8, minLng: 79.7, maxLng: 81.9, name: "Sri Lanka" },
  nepal: { minLat: 26.4, maxLat: 30.4, minLng: 80.1, maxLng: 88.2, name: "Nepal" },
  bhutan: { minLat: 26.7, maxLat: 28.3, minLng: 88.8, maxLng: 92.1, name: "Bhutan" },
  pakistan: { minLat: 23.7, maxLat: 37.1, minLng: 60.9, maxLng: 77.8, name: "Pakistan" },


  // Middle East
  saudiarabia: { minLat: 16.4, maxLat: 32.2, minLng: 34.6, maxLng: 55.7, name: "Saudi Arabia" },
  oman: { minLat: 16.6, maxLat: 26.4, minLng: 52.0, maxLng: 59.8, name: "Oman" },
  kuwait: { minLat: 28.5, maxLat: 30.1, minLng: 46.6, maxLng: 48.4, name: "Kuwait" },
  qatar: { minLat: 24.5, maxLat: 26.2, minLng: 50.8, maxLng: 51.6, name: "Qatar" },
  bahrain: { minLat: 25.8, maxLat: 26.3, minLng: 50.4, maxLng: 50.8, name: "Bahrain" },
  yemen: { minLat: 12.1, maxLat: 19.0, minLng: 42.6, maxLng: 54.5, name: "Yemen" },
  iraq: { minLat: 29.1, maxLat: 37.4, minLng: 38.8, maxLng: 48.6, name: "Iraq" },
  iran: { minLat: 25.1, maxLat: 39.8, minLng: 44.0, maxLng: 63.3, name: "Iran" },

  // === IRAQ CITIES ===
  baghdad: { minLat: 33.2, maxLat: 33.45, minLng: 44.25, maxLng: 44.5, name: "Baghdad, Iraq" },
  basra: { minLat: 30.45, maxLat: 30.55, minLng: 47.78, maxLng: 47.88, name: "Basra, Iraq" },
  mosul: { minLat: 36.3, maxLat: 36.4, minLng: 43.1, maxLng: 43.2, name: "Mosul, Iraq" },
  erbil: { minLat: 36.15, maxLat: 36.22, minLng: 44.0, maxLng: 44.08, name: "Erbil, Iraq" },
  sulaymaniyah: { minLat: 35.53, maxLat: 35.58, minLng: 45.42, maxLng: 45.48, name: "Sulaymaniyah, Iraq" },
  kirkuk: { minLat: 35.45, maxLat: 35.5, minLng: 44.38, maxLng: 44.42, name: "Kirkuk, Iraq" },
  najaf: { minLat: 31.98, maxLat: 32.02, minLng: 44.3, maxLng: 44.35, name: "Najaf, Iraq" },
  karbala: { minLat: 32.6, maxLat: 32.65, minLng: 44.0, maxLng: 44.05, name: "Karbala, Iraq" },
  nasiriyah: { minLat: 31.02, maxLat: 31.07, minLng: 46.25, maxLng: 46.3, name: "Nasiriyah, Iraq" },
  amarah: { minLat: 31.82, maxLat: 31.87, minLng: 47.13, maxLng: 47.18, name: "Amarah, Iraq" },
  ramadi: { minLat: 33.42, maxLat: 33.45, minLng: 43.28, maxLng: 43.32, name: "Ramadi, Iraq" },
  fallujah: { minLat: 33.33, maxLat: 33.37, minLng: 43.78, maxLng: 43.82, name: "Fallujah, Iraq" },
  tikrit: { minLat: 34.6, maxLat: 34.63, minLng: 43.67, maxLng: 43.7, name: "Tikrit, Iraq" },
  samarra: { minLat: 34.18, maxLat: 34.22, minLng: 43.85, maxLng: 43.9, name: "Samarra, Iraq" },
  duhok: { minLat: 36.85, maxLat: 36.88, minLng: 42.98, maxLng: 43.02, name: "Duhok, Iraq" },
  halabja: { minLat: 35.17, maxLat: 35.2, minLng: 45.97, maxLng: 46.0, name: "Halabja, Iraq" },
  zakho: { minLat: 37.13, maxLat: 37.16, minLng: 42.68, maxLng: 42.72, name: "Zakho, Iraq" },

  // === IRAN CITIES ===
  tehran: { minLat: 35.6, maxLat: 35.8, minLng: 51.3, maxLng: 51.5, name: "Tehran, Iran" },
  isfahan: { minLat: 32.6, maxLat: 32.7, minLng: 51.6, maxLng: 51.7, name: "Isfahan, Iran" },
  shiraz: { minLat: 29.58, maxLat: 29.68, minLng: 52.5, maxLng: 52.6, name: "Shiraz, Iran" },
  mashhad: { minLat: 36.28, maxLat: 36.35, minLng: 59.55, maxLng: 59.65, name: "Mashhad, Iran" },
  tabriz: { minLat: 38.05, maxLat: 38.12, minLng: 46.28, maxLng: 46.35, name: "Tabriz, Iran" },
  karaj: { minLat: 35.8, maxLat: 35.85, minLng: 50.95, maxLng: 51.0, name: "Karaj, Iran" },
  qom: { minLat: 34.63, maxLat: 34.68, minLng: 50.85, maxLng: 50.92, name: "Qom, Iran" },
  ahvaz: { minLat: 31.3, maxLat: 31.35, minLng: 48.68, maxLng: 48.72, name: "Ahvaz, Iran" },
  kermanshah: { minLat: 34.3, maxLat: 34.35, minLng: 47.05, maxLng: 47.1, name: "Kermanshah, Iran" },
  urmia: { minLat: 37.53, maxLat: 37.58, minLng: 45.0, maxLng: 45.05, name: "Urmia, Iran" },
  rasht: { minLat: 37.27, maxLat: 37.32, minLng: 49.58, maxLng: 49.62, name: "Rasht, Iran" },
  zahedan: { minLat: 29.48, maxLat: 29.52, minLng: 60.85, maxLng: 60.9, name: "Zahedan, Iran" },
  hamadan: { minLat: 34.78, maxLat: 34.82, minLng: 48.5, maxLng: 48.55, name: "Hamadan, Iran" },
  yazd: { minLat: 31.88, maxLat: 31.92, minLng: 54.35, maxLng: 54.4, name: "Yazd, Iran" },
  ardabil: { minLat: 38.23, maxLat: 38.27, minLng: 48.28, maxLng: 48.32, name: "Ardabil, Iran" },
  bandarabbas: { minLat: 27.18, maxLat: 27.22, minLng: 56.27, maxLng: 56.32, name: "Bandar Abbas, Iran" },
  sanandaj: { minLat: 35.3, maxLat: 35.33, minLng: 46.98, maxLng: 47.02, name: "Sanandaj, Iran" },
  qazvin: { minLat: 36.25, maxLat: 36.3, minLng: 50.0, maxLng: 50.05, name: "Qazvin, Iran" },
  zanjan: { minLat: 36.67, maxLat: 36.7, minLng: 48.48, maxLng: 48.52, name: "Zanjan, Iran" },
  gorgan: { minLat: 36.83, maxLat: 36.87, minLng: 54.43, maxLng: 54.47, name: "Gorgan, Iran" },
  sari: { minLat: 36.55, maxLat: 36.58, minLng: 53.05, maxLng: 53.1, name: "Sari, Iran" },
  kashan: { minLat: 33.98, maxLat: 34.02, minLng: 51.43, maxLng: 51.47, name: "Kashan, Iran" },
  kerman: { minLat: 30.28, maxLat: 30.32, minLng: 57.08, maxLng: 57.12, name: "Kerman, Iran" },
  birjand: { minLat: 32.87, maxLat: 32.9, minLng: 59.2, maxLng: 59.23, name: "Birjand, Iran" },
  persepolis: { minLat: 29.93, maxLat: 29.95, minLng: 52.88, maxLng: 52.92, name: "Persepolis, Iran (Ancient Ruins)" },

  syria: { minLat: 32.3, maxLat: 37.3, minLng: 35.7, maxLng: 42.4, name: "Syria" },
  lebanon: { minLat: 33.1, maxLat: 34.7, minLng: 35.1, maxLng: 36.6, name: "Lebanon" },
  palestine: { minLat: 31.2, maxLat: 32.6, minLng: 34.2, maxLng: 35.6, name: "Palestine" },

  // East Asia
  china: { minLat: 18.2, maxLat: 53.6, minLng: 73.5, maxLng: 135.0, name: "China" },
  hongkong: { minLat: 22.15, maxLat: 22.56, minLng: 113.83, maxLng: 114.43, name: "Hong Kong" },
  macau: { minLat: 22.1, maxLat: 22.22, minLng: 113.53, maxLng: 113.62, name: "Macau" },
  northkorea: { minLat: 37.7, maxLat: 43.0, minLng: 124.2, maxLng: 130.7, name: "North Korea" },

  // === ADDITIONAL COUNTRIES - AFRICA ===
  // North Africa
  egypt: { minLat: 22.0, maxLat: 31.7, minLng: 24.7, maxLng: 36.9, name: "Egypt" },
  libya: { minLat: 19.5, maxLat: 33.2, minLng: 9.4, maxLng: 25.2, name: "Libya" },
  sudan: { minLat: 8.7, maxLat: 22.2, minLng: 21.8, maxLng: 38.6, name: "Sudan" },
  algeria: { minLat: 18.9, maxLat: 37.1, minLng: -9.0, maxLng: 12.0, name: "Algeria" },
  mauritania: { minLat: 14.7, maxLat: 27.3, minLng: -17.1, maxLng: -4.8, name: "Mauritania" },

  // West Africa
  ivorycoast: { minLat: 4.4, maxLat: 10.7, minLng: -8.6, maxLng: -2.5, name: "Ivory Coast" },
  cotedivoire: { minLat: 4.4, maxLat: 10.7, minLng: -8.6, maxLng: -2.5, name: "Ivory Coast" },
  mali: { minLat: 10.2, maxLat: 25.0, minLng: -12.2, maxLng: 4.2, name: "Mali" },
  burkinafaso: { minLat: 9.4, maxLat: 15.1, minLng: -5.5, maxLng: 2.4, name: "Burkina Faso" },
  niger: { minLat: 11.7, maxLat: 23.5, minLng: 0.2, maxLng: 16.0, name: "Niger" },
  guinea: { minLat: 7.2, maxLat: 12.7, minLng: -15.1, maxLng: -7.6, name: "Guinea" },
  sierraleone: { minLat: 6.9, maxLat: 10.0, minLng: -13.3, maxLng: -10.3, name: "Sierra Leone" },
  liberia: { minLat: 4.4, maxLat: 8.6, minLng: -11.5, maxLng: -7.4, name: "Liberia" },
  togo: { minLat: 6.1, maxLat: 11.1, minLng: -0.1, maxLng: 1.8, name: "Togo" },
  benin: { minLat: 6.2, maxLat: 12.4, minLng: 0.8, maxLng: 3.9, name: "Benin" },
  gambia: { minLat: 13.1, maxLat: 13.8, minLng: -16.8, maxLng: -13.8, name: "Gambia" },
  guineabissau: { minLat: 10.9, maxLat: 12.7, minLng: -16.7, maxLng: -13.6, name: "Guinea-Bissau" },


  // East Africa
  ethiopia: { minLat: 3.4, maxLat: 14.9, minLng: 33.0, maxLng: 48.0, name: "Ethiopia" },
  tanzania: { minLat: -11.7, maxLat: -1.0, minLng: 29.3, maxLng: 40.4, name: "Tanzania" },
  rwanda: { minLat: -2.8, maxLat: -1.1, minLng: 28.9, maxLng: 30.9, name: "Rwanda" },
  burundi: { minLat: -4.5, maxLat: -2.3, minLng: 29.0, maxLng: 30.9, name: "Burundi" },
  somalia: { minLat: -1.7, maxLat: 12.0, minLng: 40.9, maxLng: 51.4, name: "Somalia" },
  djibouti: { minLat: 10.9, maxLat: 12.7, minLng: 41.8, maxLng: 43.4, name: "Djibouti" },
  eritrea: { minLat: 12.4, maxLat: 18.0, minLng: 36.4, maxLng: 43.1, name: "Eritrea" },
  malawi: { minLat: -17.1, maxLat: -9.4, minLng: 32.7, maxLng: 35.9, name: "Malawi" },
  mozambique: { minLat: -26.9, maxLat: -10.5, minLng: 30.2, maxLng: 40.8, name: "Mozambique" },



  comoros: { minLat: -12.4, maxLat: -11.4, minLng: 43.2, maxLng: 44.5, name: "Comoros" },

  southsudan: { minLat: 3.5, maxLat: 12.2, minLng: 24.2, maxLng: 35.9, name: "South Sudan" },

  // Central Africa
  drcongo: { minLat: -13.5, maxLat: 5.4, minLng: 12.2, maxLng: 31.3, name: "DR Congo" },
  congo: { minLat: -5.0, maxLat: 3.7, minLng: 11.2, maxLng: 18.6, name: "Republic of Congo" },
  cameroon: { minLat: 1.7, maxLat: 13.1, minLng: 8.5, maxLng: 16.2, name: "Cameroon" },
  gabon: { minLat: -3.9, maxLat: 2.3, minLng: 8.7, maxLng: 14.5, name: "Gabon" },
  centralafricanrepublic: { minLat: 2.2, maxLat: 11.0, minLng: 14.4, maxLng: 27.5, name: "Central African Republic" },
  chad: { minLat: 7.4, maxLat: 23.5, minLng: 13.5, maxLng: 24.0, name: "Chad" },
  equatorialguinea: { minLat: 0.9, maxLat: 2.3, minLng: 9.3, maxLng: 11.3, name: "Equatorial Guinea" },
  saotomeandprincipe: { minLat: 0.0, maxLat: 1.7, minLng: 6.5, maxLng: 7.5, name: "Sao Tome and Principe" },

  // Southern Africa
  namibia: { minLat: -28.9, maxLat: -17.0, minLng: 11.7, maxLng: 25.3, name: "Namibia" },
  angola: { minLat: -18.0, maxLat: -4.4, minLng: 11.7, maxLng: 24.1, name: "Angola" },
  zambia: { minLat: -18.1, maxLat: -8.2, minLng: 22.0, maxLng: 33.7, name: "Zambia" },
  zimbabwe: { minLat: -22.4, maxLat: -15.6, minLng: 25.2, maxLng: 33.1, name: "Zimbabwe" },

  // === ADDITIONAL COUNTRIES - OCEANIA ===








  frenchpolynesia: { minLat: -27.9, maxLat: -7.9, minLng: -154.7, maxLng: -134.9, name: "French Polynesia" },




  kiribati: { minLat: -11.4, maxLat: 4.7, minLng: -174.5, maxLng: 176.9, name: "Kiribati" },
  nauru: { minLat: -0.6, maxLat: -0.5, minLng: 166.9, maxLng: 167.0, name: "Nauru" },
  tuvalu: { minLat: -10.8, maxLat: -5.7, minLng: 176.1, maxLng: 179.9, name: "Tuvalu" },

  // === OBSCURE & FASCINATING PLACES ===

  // Remote Islands
  easterisland: { minLat: -27.2, maxLat: -27.0, minLng: -109.5, maxLng: -109.2, name: "Easter Island, Chile" },
  rapanui: { minLat: -27.2, maxLat: -27.0, minLng: -109.5, maxLng: -109.2, name: "Easter Island (Rapa Nui)" },
  galapagos: { minLat: -1.4, maxLat: 0.3, minLng: -91.7, maxLng: -89.2, name: "Galapagos Islands, Ecuador" },
  socotra: { minLat: 12.2, maxLat: 12.7, minLng: 52.0, maxLng: 54.5, name: "Socotra Island, Yemen" },
  tristanda: { minLat: -37.15, maxLat: -37.0, minLng: -12.4, maxLng: -12.2, name: "Tristan da Cunha" },
  ascensionisland: { minLat: -8.0, maxLat: -7.85, minLng: -14.45, maxLng: -14.3, name: "Ascension Island" },
  sainthelena: { minLat: -16.05, maxLat: -15.9, minLng: -5.8, maxLng: -5.6, name: "Saint Helena" },
  norfolkisland: { minLat: -29.1, maxLat: -29.0, minLng: 167.9, maxLng: 168.0, name: "Norfolk Island, Australia" },
  christmasisland: { minLat: -10.55, maxLat: -10.4, minLng: 105.55, maxLng: 105.75, name: "Christmas Island, Australia" },
  cocosislands: { minLat: -12.2, maxLat: -12.05, minLng: 96.8, maxLng: 96.95, name: "Cocos (Keeling) Islands" },
  pitcairnisland: { minLat: -25.1, maxLat: -25.0, minLng: -130.15, maxLng: -130.05, name: "Pitcairn Island" },
  rodrigues: { minLat: -19.75, maxLat: -19.65, minLng: 63.3, maxLng: 63.5, name: "Rodrigues Island, Mauritius" },
  sanandres: { minLat: 12.5, maxLat: 12.6, minLng: -81.75, maxLng: -81.65, name: "San Andres Island, Colombia" },

  pontadelgada: { minLat: 37.73, maxLat: 37.76, minLng: -25.68, maxLng: -25.64, name: "Ponta Delgada, Azores" },

  funchal: { minLat: 32.63, maxLat: 32.67, minLng: -16.95, maxLng: -16.88, name: "Funchal, Madeira" },
  canaryislands: { minLat: 27.6, maxLat: 29.4, minLng: -18.2, maxLng: -13.3, name: "Canary Islands, Spain" },






  niue: { minLat: -19.15, maxLat: -18.95, minLng: -170.0, maxLng: -169.75, name: "Niue" },
  tokelau: { minLat: -9.4, maxLat: -8.5, minLng: -172.5, maxLng: -171.2, name: "Tokelau" },
  wallis: { minLat: -14.4, maxLat: -13.2, minLng: -178.2, maxLng: -176.1, name: "Wallis and Futuna" },
  americansamoa: { minLat: -14.4, maxLat: -14.15, minLng: -170.85, maxLng: -170.5, name: "American Samoa" },
  pagopago: { minLat: -14.29, maxLat: -14.26, minLng: -170.72, maxLng: -170.68, name: "Pago Pago, American Samoa" },
  northernmariana: { minLat: 14.1, maxLat: 20.6, minLng: 144.9, maxLng: 146.1, name: "Northern Mariana Islands" },
  saipan: { minLat: 15.1, maxLat: 15.3, minLng: 145.7, maxLng: 145.85, name: "Saipan, CNMI" },
  midwayatoll: { minLat: 28.18, maxLat: 28.23, minLng: -177.42, maxLng: -177.32, name: "Midway Atoll" },

  // Extreme Weather & Geography Places
  oymyakon: { minLat: 63.45, maxLat: 63.47, minLng: 142.77, maxLng: 142.8, name: "Oymyakon, Russia (Coldest Town)" },
  verkhoyansk: { minLat: 67.54, maxLat: 67.56, minLng: 133.38, maxLng: 133.42, name: "Verkhoyansk, Russia" },
  deathvalley: { minLat: 36.2, maxLat: 36.8, minLng: -117.2, maxLng: -116.4, name: "Death Valley, California" },
  furnacecreek: { minLat: 36.45, maxLat: 36.47, minLng: -116.88, maxLng: -116.85, name: "Furnace Creek, Death Valley" },
  atacama: { minLat: -27.5, maxLat: -22.0, minLng: -71.0, maxLng: -68.0, name: "Atacama Desert, Chile" },
  sanpedrodeatacama: { minLat: -22.92, maxLat: -22.9, minLng: -68.22, maxLng: -68.18, name: "San Pedro de Atacama, Chile" },
  cooberpedy: { minLat: -29.02, maxLat: -28.99, minLng: 134.75, maxLng: 134.78, name: "Coober Pedy, Australia (Underground Town)" },
  mountisa: { minLat: -20.75, maxLat: -20.7, minLng: 139.48, maxLng: 139.52, name: "Mount Isa, Australia" },
  alicesprings: { minLat: -23.72, maxLat: -23.68, minLng: 133.85, maxLng: 133.9, name: "Alice Springs, Australia" },
  uluru: { minLat: -25.4, maxLat: -25.3, minLng: 131.0, maxLng: 131.1, name: "Uluru (Ayers Rock), Australia" },

  // Unique Enclaves & Border Towns
  baarle: { minLat: 51.43, maxLat: 51.45, minLng: 4.92, maxLng: 4.94, name: "Baarle-Nassau/Hertog (Border Enclave)" },
  campioneitalia: { minLat: 45.96, maxLat: 45.98, minLng: 8.97, maxLng: 8.99, name: "Campione d'Italia (Italian Enclave in Switzerland)" },
  busingen: { minLat: 47.69, maxLat: 47.71, minLng: 8.68, maxLng: 8.71, name: "Busingen, Germany (Enclave in Switzerland)" },
  llívia: { minLat: 42.46, maxLat: 42.48, minLng: 1.97, maxLng: 1.99, name: "Llívia, Spain (Enclave in France)" },
  ceuta: { minLat: 35.88, maxLat: 35.9, minLng: -5.32, maxLng: -5.28, name: "Ceuta, Spain (Africa)" },
  melilla: { minLat: 35.28, maxLat: 35.3, minLng: -2.96, maxLng: -2.93, name: "Melilla, Spain (Africa)" },
  kaliningrad: { minLat: 54.68, maxLat: 54.75, minLng: 20.45, maxLng: 20.55, name: "Kaliningrad, Russia (Exclave)" },
  nakhchivan: { minLat: 39.2, maxLat: 39.25, minLng: 45.4, maxLng: 45.45, name: "Nakhchivan, Azerbaijan (Exclave)" },

  // High Altitude Towns
  lhasa: { minLat: 29.65, maxLat: 29.7, minLng: 91.1, maxLng: 91.15, name: "Lhasa, Tibet" },
  lapaz: { minLat: -16.55, maxLat: -16.45, minLng: -68.2, maxLng: -68.1, name: "La Paz, Bolivia (Highest Capital)" },
  potosi: { minLat: -19.6, maxLat: -19.55, minLng: -65.78, maxLng: -65.73, name: "Potosi, Bolivia" },
  cusco: { minLat: -13.55, maxLat: -13.5, minLng: -72.0, maxLng: -71.95, name: "Cusco, Peru" },
  leadville: { minLat: 39.24, maxLat: 39.26, minLng: -106.3, maxLng: -106.28, name: "Leadville, Colorado (Highest US City)" },

  // Remote Settlements
  ittoqqortoormiit: { minLat: 70.48, maxLat: 70.5, minLng: -21.98, maxLng: -21.95, name: "Ittoqqortoormiit, Greenland" },
  supai: { minLat: 36.23, maxLat: 36.25, minLng: -112.7, maxLng: -112.68, name: "Supai, Arizona (Most Remote US Town)" },
  eucla: { minLat: -31.7, maxLat: -31.68, minLng: 128.88, maxLng: 128.9, name: "Eucla, Australia" },
  meekatharra: { minLat: -26.6, maxLat: -26.58, minLng: 118.48, maxLng: 118.5, name: "Meekatharra, Australia" },
  williamsoncreek: { minLat: -28.15, maxLat: -28.13, minLng: 135.85, maxLng: 135.87, name: "William Creek, Australia" },
  kaktovik: { minLat: 70.13, maxLat: 70.14, minLng: -143.65, maxLng: -143.6, name: "Kaktovik, Alaska" },
  coldfoot: { minLat: 67.25, maxLat: 67.27, minLng: -150.2, maxLng: -150.17, name: "Coldfoot, Alaska" },
  wiseman: { minLat: 67.4, maxLat: 67.42, minLng: -150.12, maxLng: -150.08, name: "Wiseman, Alaska" },

  // Unusual Named Places
  hell: { minLat: 63.44, maxLat: 63.46, minLng: 10.9, maxLng: 10.92, name: "Hell, Norway" },
  llanfairpwllgwyngyll: { minLat: 53.22, maxLat: 53.23, minLng: -4.22, maxLng: -4.2, name: "Llanfairpwllgwyngyll, Wales" },
  disappointmentisland: { minLat: -50.62, maxLat: -50.6, minLng: 165.95, maxLng: 165.98, name: "Disappointment Island, NZ" },
  uselessloop: { minLat: -26.15, maxLat: -26.13, minLng: 113.38, maxLng: 113.42, name: "Useless Loop, Australia" },
  bumblebee: { minLat: 34.25, maxLat: 34.27, minLng: -112.27, maxLng: -112.24, name: "Bumble Bee, Arizona" },
  whynot: { minLat: 35.8, maxLat: 35.82, minLng: -80.05, maxLng: -80.02, name: "Why Not, North Carolina" },
  boringOR: { minLat: 45.43, maxLat: 45.45, minLng: -122.37, maxLng: -122.34, name: "Boring, Oregon" },
  dull: { minLat: 56.48, maxLat: 56.5, minLng: -3.9, maxLng: -3.87, name: "Dull, Scotland" },
  bland: { minLat: -33.87, maxLat: -33.85, minLng: 147.2, maxLng: 147.22, name: "Bland, Australia" },
  accident: { minLat: 39.62, maxLat: 39.64, minLng: -79.33, maxLng: -79.3, name: "Accident, Maryland" },
  batman: { minLat: 37.88, maxLat: 37.9, minLng: 41.12, maxLng: 41.15, name: "Batman, Turkey" },

  // Historic & Cultural Wonders
  machupicchu: { minLat: -13.17, maxLat: -13.15, minLng: -72.55, maxLng: -72.53, name: "Machu Picchu, Peru" },
  petra: { minLat: 30.32, maxLat: 30.35, minLng: 35.44, maxLng: 35.47, name: "Petra, Jordan" },
  angkorwat: { minLat: 13.4, maxLat: 13.45, minLng: 103.85, maxLng: 103.9, name: "Angkor Wat, Cambodia" },
  cappadocia: { minLat: 38.6, maxLat: 38.7, minLng: 34.8, maxLng: 34.9, name: "Cappadocia, Turkey" },
  goreme: { minLat: 38.64, maxLat: 38.66, minLng: 34.82, maxLng: 34.84, name: "Goreme, Cappadocia" },
  shirakawago: { minLat: 36.25, maxLat: 36.27, minLng: 136.9, maxLng: 136.92, name: "Shirakawa-go, Japan" },
  hallstatt: { minLat: 47.55, maxLat: 47.57, minLng: 13.64, maxLng: 13.66, name: "Hallstatt, Austria" },
  cinque: { minLat: 44.1, maxLat: 44.15, minLng: 9.65, maxLng: 9.75, name: "Cinque Terre, Italy" },
  santorinisunset: { minLat: 36.38, maxLat: 36.48, minLng: 25.4, maxLng: 25.5, name: "Santorini, Greece" },
  oia: { minLat: 36.46, maxLat: 36.47, minLng: 25.37, maxLng: 25.38, name: "Oia, Santorini" },
  dubrovnikoldtown: { minLat: 42.64, maxLat: 42.65, minLng: 18.1, maxLng: 18.12, name: "Dubrovnik Old Town, Croatia" },
  chefchaouen: { minLat: 35.16, maxLat: 35.18, minLng: -5.27, maxLng: -5.25, name: "Chefchaouen, Morocco (Blue City)" },
  rotorua: { minLat: -38.15, maxLat: -38.1, minLng: 176.24, maxLng: 176.3, name: "Rotorua, New Zealand (Geothermal)" },

  // Ghost Towns & Abandoned Places
  pripyat: { minLat: 51.4, maxLat: 51.42, minLng: 30.05, maxLng: 30.08, name: "Pripyat, Ukraine (Chernobyl)" },
  chernobyl: { minLat: 51.27, maxLat: 51.29, minLng: 30.22, maxLng: 30.24, name: "Chernobyl, Ukraine" },
  bodie: { minLat: 38.21, maxLat: 38.22, minLng: -119.02, maxLng: -119.0, name: "Bodie Ghost Town, California" },
  kolmanskop: { minLat: -26.71, maxLat: -26.69, minLng: 15.23, maxLng: 15.25, name: "Kolmanskop, Namibia (Desert Ghost Town)" },
  craco: { minLat: 40.38, maxLat: 40.39, minLng: 16.43, maxLng: 16.44, name: "Craco, Italy (Medieval Ghost Town)" },

  // Unusual Landscapes
  salardeuyuni: { minLat: -20.5, maxLat: -20.0, minLng: -68.0, maxLng: -67.0, name: "Salar de Uyuni, Bolivia (Salt Flats)" },
  whitsandsnm: { minLat: 32.75, maxLat: 32.85, minLng: -106.35, maxLng: -106.2, name: "White Sands, New Mexico" },
  monumentvalley: { minLat: 36.98, maxLat: 37.0, minLng: -110.12, maxLng: -110.08, name: "Monument Valley, Arizona" },
  antelope: { minLat: 36.86, maxLat: 36.87, minLng: -111.38, maxLng: -111.36, name: "Antelope Canyon, Arizona" },
  zhangye: { minLat: 38.92, maxLat: 38.95, minLng: 100.1, maxLng: 100.15, name: "Zhangye Rainbow Mountains, China" },
  trolltunga: { minLat: 60.12, maxLat: 60.14, minLng: 6.73, maxLng: 6.76, name: "Trolltunga, Norway" },
  geirangerfjord: { minLat: 62.1, maxLat: 62.15, minLng: 7.0, maxLng: 7.1, name: "Geirangerfjord, Norway" },
  plitvice: { minLat: 44.85, maxLat: 44.92, minLng: 15.55, maxLng: 15.65, name: "Plitvice Lakes, Croatia" },
  havasu: { minLat: 36.25, maxLat: 36.27, minLng: -112.7, maxLng: -112.68, name: "Havasu Falls, Arizona" },
  iguazu: { minLat: -25.7, maxLat: -25.65, minLng: -54.47, maxLng: -54.42, name: "Iguazu Falls, Argentina/Brazil" },
  victoriafalls: { minLat: -17.93, maxLat: -17.91, minLng: 25.85, maxLng: 25.87, name: "Victoria Falls, Zimbabwe/Zambia" },
};

async function geocodeLocation(location: string, apiKey: string) {
  try {
    const geocodeUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(location)}&key=${apiKey}`;
    const response = await fetch(geocodeUrl);
    const data = await response.json();

    if (data.status === "OK" && data.results.length > 0) {
      const result = data.results[0];
      const lat = result.geometry.location.lat;
      const lng = result.geometry.location.lng;

      // Create a region around this location (approximately 0.2 degrees = ~20km radius)
      return {
        minLat: lat - 0.15,
        maxLat: lat + 0.15,
        minLng: lng - 0.15,
        maxLng: lng + 0.15,
        name: result.formatted_address.split(',')[0] // Use the first part of the formatted address
      };
    }

    return null;
  } catch (error) {
    console.error("Error geocoding location:", error);
    return null;
  }
}

// Calculate Levenshtein distance between two strings
function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

function findRegion(searchTerm: string) {
  const normalized = searchTerm.toLowerCase().trim().replace(/\s+/g, '');

  // Direct match
  if (GLOBAL_REGIONS[normalized as keyof typeof GLOBAL_REGIONS]) {
    return GLOBAL_REGIONS[normalized as keyof typeof GLOBAL_REGIONS];
  }

  // Partial match - only match if search term is a PREFIX of the key
  // AND the prefix is long enough relative to the full key
  // This prevents "india" (5 chars) from matching "indianapolis" (12 chars)
  // But allows "van" (3 chars) to match "vancouver" (9 chars)
  for (const [key, region] of Object.entries(GLOBAL_REGIONS)) {
    const normalizedKey = key.replace(/\s+/g, '');

    // Only match if:
    // 1. Search term is at least 3 chars
    // 2. It's a prefix of the key
    // 3. EITHER the search term is >= 7 chars OR it's at least 50% of the key length
    //    This prevents "india" (5 chars, 42% of "indianapolis") from matching
    //    But allows "vancouv" (7 chars) or "toront" (6 chars, 60% of "toronto") to match
    const prefixRatio = normalized.length / normalizedKey.length;
    if (normalized.length >= 3 &&
        normalizedKey.startsWith(normalized) &&
        (normalized.length >= 7 || prefixRatio >= 0.5)) {
      return region;
    }
  }

  return null;
}

// Find closest region match using fuzzy string matching
function findClosestRegion(searchTerm: string): { region: typeof GLOBAL_REGIONS[keyof typeof GLOBAL_REGIONS]; key: string; score: number } | null {
  const normalized = searchTerm.toLowerCase().trim().replace(/\s+/g, '');

  let bestMatch: { region: typeof GLOBAL_REGIONS[keyof typeof GLOBAL_REGIONS]; key: string; score: number } | null = null;
  let bestDistance = Infinity;

  for (const [key, region] of Object.entries(GLOBAL_REGIONS)) {
    // Check both the key and the full region name for better matching
    const normalizedKey = key.replace(/\s+/g, '');
    const normalizedName = region.name.toLowerCase().replace(/\s+/g, '');

    // Calculate distance for both key and name, use the better match
    const keyDistance = levenshteinDistance(normalized, normalizedKey);
    const nameDistance = levenshteinDistance(normalized, normalizedName);
    const distance = Math.min(keyDistance, nameDistance);

    // Use the string that gave the better match for similarity calculation
    const matchString = keyDistance < nameDistance ? normalizedKey : normalizedName;
    const maxLength = Math.max(normalized.length, matchString.length);
    const similarity = 1 - (distance / maxLength);

    // Find the best match (closest distance)
    if (distance < bestDistance) {
      bestDistance = distance;
      bestMatch = { region, key, score: similarity };
    }
  }

  return bestMatch;
}

async function checkStreetViewAvailability(lat: number, lng: number, apiKey: string): Promise<{ available: boolean; date?: string }> {
  try {
    const metadataUrl = `https://maps.googleapis.com/maps/api/streetview/metadata?location=${lat},${lng}&key=${apiKey}`;
    const response = await fetch(metadataUrl);
    const data = await response.json();

    if (data.status === "OK") {
      // Extract date from metadata (format: YYYY-MM)
      const date = data.date || null;
      return { available: true, date };
    }

    return { available: false };
  } catch (error) {
    console.error("Error checking Street View availability:", error);
    return { available: false };
  }
}

// Find OFFICIAL Street View only (source=outdoor) - prioritize these
async function findOfficialStreetView(lat: number, lng: number, apiKey: string, radius = 50): Promise<{ lat: number; lng: number; date?: string; isOfficial: boolean } | null> {
  try {
    // Try with outdoor source only (official Street View coverage from Google cars)
    const metadataUrl = `https://maps.googleapis.com/maps/api/streetview/metadata?location=${lat},${lng}&radius=${radius}&source=outdoor&key=${apiKey}`;
    const response = await fetch(metadataUrl);
    const data = await response.json();

    if (data.status === "OK" && data.location) {
      return {
        lat: data.location.lat,
        lng: data.location.lng,
        date: data.date || "Unknown",
        isOfficial: true
      };
    }

    return null;
  } catch (error) {
    console.error("Error finding official Street View:", error);
    return null;
  }
}

// Find ANY imagery (including user-uploaded 360 photos) - use as fallback
async function findAnyStreetView(lat: number, lng: number, apiKey: string, radius = 50): Promise<{ lat: number; lng: number; date?: string; isOfficial: boolean } | null> {
  try {
    // Try without source restriction (includes user-uploaded 360 photos/PhotoSpheres)
    let metadataUrl = `https://maps.googleapis.com/maps/api/streetview/metadata?location=${lat},${lng}&radius=${radius}&key=${apiKey}`;
    let response = await fetch(metadataUrl);
    let data = await response.json();

    if (data.status === "OK" && data.location) {
      // Check if this is also available as official outdoor - if so, mark as official
      const outdoorUrl = `https://maps.googleapis.com/maps/api/streetview/metadata?location=${data.location.lat},${data.location.lng}&radius=10&source=outdoor&key=${apiKey}`;
      const outdoorResponse = await fetch(outdoorUrl);
      const outdoorData = await outdoorResponse.json();
      const isOfficial = outdoorData.status === "OK";

      return {
        lat: data.location.lat,
        lng: data.location.lng,
        date: data.date || "Unknown",
        isOfficial
      };
    }

    // Try with larger radius for remote areas
    const largerRadii = [200, 500, 1000, 2000, 5000];
    for (const r of largerRadii) {
      if (r <= radius) continue;
      metadataUrl = `https://maps.googleapis.com/maps/api/streetview/metadata?location=${lat},${lng}&radius=${r}&key=${apiKey}`;
      response = await fetch(metadataUrl);
      data = await response.json();

      if (data.status === "OK" && data.location) {
        return {
          lat: data.location.lat,
          lng: data.location.lng,
          date: data.date || "Unknown",
          isOfficial: false // Large radius usually means user-uploaded
        };
      }
    }

    return null;
  } catch (error) {
    console.error("Error finding any Street View:", error);
    return null;
  }
}

// Find Street View near a location - tries official first, then any
// Returns result with isOfficial flag to track source type
async function findStreetViewNearby(lat: number, lng: number, apiKey: string, radius = 50): Promise<{ lat: number; lng: number; date?: string; isOfficial?: boolean } | null> {
  // First try to find official Street View
  const official = await findOfficialStreetView(lat, lng, apiKey, radius);
  if (official) {
    return official;
  }

  // Fall back to any imagery (including user-uploaded)
  return findAnyStreetView(lat, lng, apiKey, radius);
}

// Snap coordinates to the nearest road using Google Roads API
// Returns snapped coordinates if successful, or null if Roads API is not available/enabled
async function snapToRoad(lat: number, lng: number, apiKey: string): Promise<{ lat: number; lng: number; error?: string } | null> {
  try {
    const roadsUrl = `https://roads.googleapis.com/v1/nearestRoads?points=${lat},${lng}&key=${apiKey}`;
    const response = await fetch(roadsUrl);

    // Check if Roads API is enabled
    if (response.status === 403 || response.status === 400) {
      return { lat, lng, error: 'ROADS_API_NOT_ENABLED' };
    }

    const data = await response.json();

    if (data.snappedPoints && data.snappedPoints.length > 0) {
      const snapped = data.snappedPoints[0];
      return {
        lat: snapped.location.latitude,
        lng: snapped.location.longitude
      };
    }

    return null;
  } catch (error) {
    console.error("Error snapping to road:", error);
    return null;
  }
}

// Simple in-memory cache for verified trail locations with Street View (keyed by normalized location name)
const verifiedTrailCache = new Map<string, Array<{ lat: number; lng: number; date: string }>>();

// Major population centers for large regions (provinces/territories)
// These are used to search for trails in populated areas rather than wilderness
const POPULATION_CENTERS: Record<string, Array<{ lat: number; lng: number; name: string }>> = {
  "British Columbia": [
    { lat: 49.25, lng: -123.1, name: "Vancouver" },
    { lat: 48.43, lng: -123.37, name: "Victoria" },
    { lat: 49.88, lng: -119.49, name: "Kelowna" },
    { lat: 53.92, lng: -122.75, name: "Prince George" },
    { lat: 49.16, lng: -123.93, name: "Nanaimo" }
  ],
  "Alberta": [
    { lat: 51.05, lng: -114.07, name: "Calgary" },
    { lat: 53.55, lng: -113.47, name: "Edmonton" },
    { lat: 49.70, lng: -112.83, name: "Lethbridge" },
    { lat: 51.04, lng: -113.79, name: "Banff" },
    { lat: 52.13, lng: -106.66, name: "Red Deer" }
  ],
  "Ontario": [
    { lat: 43.65, lng: -79.38, name: "Toronto" },
    { lat: 45.42, lng: -75.69, name: "Ottawa" },
    { lat: 43.26, lng: -79.87, name: "Hamilton" },
    { lat: 42.98, lng: -81.25, name: "London" },
    { lat: 44.31, lng: -79.33, name: "Barrie" }
  ],
  "Quebec": [
    { lat: 45.50, lng: -73.57, name: "Montreal" },
    { lat: 46.81, lng: -71.21, name: "Quebec City" },
    { lat: 45.53, lng: -73.75, name: "Laval" },
    { lat: 45.47, lng: -75.70, name: "Gatineau" },
    { lat: 45.40, lng: -71.89, name: "Sherbrooke" }
  ],
  "Manitoba": [
    { lat: 49.90, lng: -97.14, name: "Winnipeg" },
    { lat: 49.84, lng: -99.95, name: "Brandon" },
    { lat: 50.45, lng: -96.33, name: "Steinbach" }
  ],
  "Saskatchewan": [
    { lat: 52.13, lng: -106.67, name: "Saskatoon" },
    { lat: 50.45, lng: -104.62, name: "Regina" },
    { lat: 53.20, lng: -105.75, name: "Prince Albert" }
  ],
  "Nova Scotia": [
    { lat: 44.65, lng: -63.58, name: "Halifax" },
    { lat: 46.14, lng: -60.19, name: "Sydney" },
    { lat: 44.40, lng: -64.50, name: "Lunenburg" }
  ],
  "New Brunswick": [
    { lat: 45.27, lng: -66.06, name: "Saint John" },
    { lat: 46.09, lng: -64.78, name: "Moncton" },
    { lat: 45.96, lng: -66.64, name: "Fredericton" }
  ],
  "Newfoundland and Labrador": [
    { lat: 47.56, lng: -52.71, name: "St. John's" },
    { lat: 48.95, lng: -54.57, name: "Gander" },
    { lat: 48.39, lng: -58.28, name: "Corner Brook" }
  ],
  "Prince Edward Island": [
    { lat: 46.24, lng: -63.13, name: "Charlottetown" },
    { lat: 46.40, lng: -63.80, name: "Summerside" }
  ],
  "Yukon": [
    { lat: 60.72, lng: -135.05, name: "Whitehorse" }
  ],
  "Northwest Territories": [
    { lat: 62.45, lng: -114.38, name: "Yellowknife" }
  ],
  "Nunavut": [
    { lat: 63.75, lng: -68.52, name: "Iqaluit" }
  ]
};

// Fetch trail and park candidates using Google Places API
async function fetchTrailCandidates(
  region: typeof GLOBAL_REGIONS[keyof typeof GLOBAL_REGIONS],
  apiKey: string
): Promise<Array<{ lat: number; lng: number }>> {
  const candidates: Array<{ lat: number; lng: number }> = [];
  const seenLocations = new Set<string>(); // Dedupe by lat,lng

  try {
    // Calculate region size to determine search strategy
    const latDiff = region.maxLat - region.minLat;
    const lngDiff = region.maxLng - region.minLng;
    const isLargeRegion = latDiff > 5 || lngDiff > 5;

    // Determine search points - use population centers for large regions
    const searchPoints: Array<{ lat: number; lng: number }> = [];

    if (isLargeRegion) {
      // For large regions (provinces), use major population centers
      const populationCenters = POPULATION_CENTERS[region.name];
      if (populationCenters && populationCenters.length > 0) {
        console.log(`Using ${populationCenters.length} population centers for ${region.name}`);
        searchPoints.push(...populationCenters);
      } else {
        // Fallback to sampling with southern bias if no population centers defined
        console.log(`No population centers defined for ${region.name}, using sampling`);
        for (let i = 0; i < 5; i++) {
          const latBias = Math.pow(Math.random(), 2); // Bias toward southern areas
          const lat = region.minLat + latBias * latDiff;
          const lng = region.minLng + Math.random() * lngDiff;
          searchPoints.push({ lat, lng });
        }
      }
    } else {
      // For cities, just use the center
      searchPoints.push({
        lat: (region.minLat + region.maxLat) / 2,
        lng: (region.minLng + region.maxLng) / 2
      });
    }

    // Search radius - smaller for cities, larger for provinces
    const radiusMeters = isLargeRegion ? 50000 : 10000; // 50km for provinces, 10km for cities

    // Broader search parameters - multiple types and keywords
    const searchConfigs = [
      { type: 'park', keyword: 'trail walking' },
      { type: 'park', keyword: 'bike path' },
      { type: 'tourist_attraction', keyword: 'trail' },
      { type: 'point_of_interest', keyword: 'walking path' }
    ];

    // Search from each sample point
    for (const point of searchPoints) {
      for (const config of searchConfigs) {
        try {
          let nextPageToken: string | undefined = undefined;
          let pagesProcessed = 0;
          const maxPages = 3; // Limit to 3 pages (60 results) per search to control API costs

          do {
            // Build URL with optional pagetoken
            let placesUrl = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${point.lat},${point.lng}&radius=${radiusMeters}&keyword=${encodeURIComponent(config.keyword)}&type=${config.type}&key=${apiKey}`;
            if (nextPageToken) {
              placesUrl = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?pagetoken=${nextPageToken}&key=${apiKey}`;
              // Wait briefly before using pagetoken (Google requires short delay)
              await new Promise(resolve => setTimeout(resolve, 2000));
            }

            const response = await fetch(placesUrl);
            const data = await response.json();

            if (data.status === "OK" && data.results) {
              // Process ALL results from this page
              for (const place of data.results) {
                if (place.geometry && place.geometry.location) {
                  const locationKey = `${place.geometry.location.lat.toFixed(4)},${place.geometry.location.lng.toFixed(4)}`;
                  if (!seenLocations.has(locationKey)) {
                    seenLocations.add(locationKey);
                    candidates.push({
                      lat: place.geometry.location.lat,
                      lng: place.geometry.location.lng
                    });
                  }
                }
              }

              nextPageToken = data.next_page_token;
              pagesProcessed++;
            } else {
              // No more results or error
              break;
            }

            // Stop if we have enough candidates
            if (candidates.length >= 50) {
              nextPageToken = undefined;
            }
          } while (nextPageToken && pagesProcessed < maxPages);

          // Stop early if we have many candidates
          if (candidates.length >= 50) {
            break;
          }
        } catch (error) {
          console.error(`Error searching for ${config.type}/${config.keyword}:`, error);
        }
      }

      if (candidates.length >= 50) {
        break;
      }
    }

    console.log(`Found ${candidates.length} trail candidates for ${region.name} (will be cached after Street View verification)`);
    return candidates;
  } catch (error) {
    console.error("Error fetching trail candidates:", error);
    return [];
  }
}

async function generateRandomCoordinates(
  region: typeof GLOBAL_REGIONS[keyof typeof GLOBAL_REGIONS],
  count: number,
  apiKey: string
) {
  const officialLocations: Array<{ lat: number; lng: number; name: string; type: string; date: string }> = [];
  const userUploadedLocations: Array<{ lat: number; lng: number; name: string; type: string; date: string }> = [];
  const targetTrailCount = Math.min(3, count); // Try to get at least 3 trail locations
  const targetOfficialCount = 19; // Try to get 19 official Street View images
  const cacheKey = region.name.toLowerCase().replace(/\s+/g, '-');

  // PHASE 1: Try to get trail/park/path locations first (these are typically official)
  console.log(`Attempting to find ${targetTrailCount} trail/park/path locations...`);

  // Get existing verified trails from cache
  let verifiedTrails = verifiedTrailCache.get(cacheKey) || [];
  console.log(`Found ${verifiedTrails.length} cached verified trail locations for ${region.name}`);

  // Add cached trails to locations first
  for (let i = 0; i < Math.min(targetTrailCount, verifiedTrails.length); i++) {
    officialLocations.push({
      lat: verifiedTrails[i].lat,
      lng: verifiedTrails[i].lng,
      name: region.name,
      type: "trail",
      date: verifiedTrails[i].date
    });
    console.log(`Using cached trail location ${officialLocations.length}/${targetTrailCount}`);
  }

  // If we still need more trails, fetch and verify new candidates
  if (officialLocations.length < targetTrailCount) {
    const needed = targetTrailCount - officialLocations.length;
    console.log(`Need ${needed} more trail locations, fetching candidates...`);

    const trailCandidates = await fetchTrailCandidates(region, apiKey);
    const newVerifiedTrails: Array<{ lat: number; lng: number; date: string }> = [];

    if (trailCandidates.length > 0) {
      console.log(`Checking ${trailCandidates.length} trail candidates for Street View coverage...`);

      // Create a set of already verified coordinates to avoid duplicates
      const existingCoords = new Set(
        verifiedTrails.map(t => `${t.lat.toFixed(4)},${t.lng.toFixed(4)}`)
      );

      for (const candidate of trailCandidates) {
        // Try to find OFFICIAL Street View near this trail location
        const streetView = await findOfficialStreetView(candidate.lat, candidate.lng, apiKey, 100);

        if (streetView) {
          const verifiedLat = Number(streetView.lat.toFixed(6));
          const verifiedLng = Number(streetView.lng.toFixed(6));
          const verifiedDate = streetView.date || "Unknown";
          const coordKey = `${verifiedLat.toFixed(4)},${verifiedLng.toFixed(4)}`;

          // Skip if we already have this location
          if (existingCoords.has(coordKey)) {
            continue;
          }

          existingCoords.add(coordKey);
          newVerifiedTrails.push({
            lat: verifiedLat,
            lng: verifiedLng,
            date: verifiedDate
          });

          if (officialLocations.length < targetTrailCount) {
            officialLocations.push({
              lat: verifiedLat,
              lng: verifiedLng,
              name: region.name,
              type: "trail",
              date: verifiedDate
            });
            console.log(`Found new trail location ${officialLocations.length}/${targetTrailCount}`);
          }

          // Stop if we've hit our target
          if (officialLocations.length >= targetTrailCount) {
            break;
          }
        }
      }

      // Merge new verified trails with existing cache (keep all verified trails)
      if (newVerifiedTrails.length > 0) {
        const mergedTrails = [...verifiedTrails, ...newVerifiedTrails];
        // Limit cache size to prevent unbounded growth
        const limitedTrails = mergedTrails.slice(0, 20);
        verifiedTrailCache.set(cacheKey, limitedTrails);
        console.log(`Updated cache: ${verifiedTrails.length} existing + ${newVerifiedTrails.length} new = ${limitedTrails.length} total verified trails for ${region.name}`);
      }
    }
  }

  console.log(`Found ${officialLocations.length} trail locations out of ${targetTrailCount} target, filling remaining with random coordinates...`);

  // PHASE 2: Fill remaining slots with OFFICIAL Street View first
  const remainingOfficialCount = targetOfficialCount - officialLocations.length;

  // Calculate region size to determine if it's a large area (like a province)
  const latRange = region.maxLat - region.minLat;
  const lngRange = region.maxLng - region.minLng;
  const isLargeRegion = latRange > 5 || lngRange > 5; // Provinces are much larger

  // For large regions, try many more times since most random coords will be wilderness
  const maxAttempts = isLargeRegion ? remainingOfficialCount * 250 : remainingOfficialCount * 25;
  let attempts = 0;

  // Use batch checking to speed things up
  const batchSize = 10;
  let pendingChecks: Promise<{ lat: number; lng: number; available: boolean; date?: string; isOfficial: boolean }>[] = [];
  let roadsApiAvailable = true; // Track if Roads API is available
  let roadsApiChecked = false; // Only check once per batch

  // Track all coordinates to avoid duplicates
  const usedCoords = new Set(
    officialLocations.map(l => `${l.lat.toFixed(4)},${l.lng.toFixed(4)}`)
  );

  while (officialLocations.length < targetOfficialCount && attempts < maxAttempts) {
    // Generate batch of coordinates
    while (pendingChecks.length < batchSize && attempts < maxAttempts) {
      attempts++;

      let lat, lng;

      if (isLargeRegion) {
        // For large regions, bias HEAVILY toward the southern populated areas
        const latBias = Math.pow(Math.random(), 3); // Even stronger bias toward south
        lat = region.minLat + latBias * (region.maxLat - region.minLat);
        lng = region.minLng + Math.random() * (region.maxLng - region.minLng);
      } else {
        // For cities, uniform distribution is fine
        lat = region.minLat + Math.random() * (region.maxLat - region.minLat);
        lng = region.minLng + Math.random() * (region.maxLng - region.minLng);
      }

      const initialLat = Number(lat.toFixed(6));
      const initialLng = Number(lng.toFixed(6));

      pendingChecks.push(
        (async () => {
          let finalLat = initialLat;
          let finalLng = initialLng;

          // Try road snapping if available
          if (roadsApiAvailable) {
            const snapped = await snapToRoad(initialLat, initialLng, apiKey);
            if (snapped) {
              if (snapped.error === 'ROADS_API_NOT_ENABLED') {
                if (!roadsApiChecked) {
                  console.log("Roads API not enabled - falling back to outdoor Street View search");
                  roadsApiChecked = true;
                  roadsApiAvailable = false;
                }
              } else {
                finalLat = Number(snapped.lat.toFixed(6));
                finalLng = Number(snapped.lng.toFixed(6));
              }
            }
          }

          // ONLY look for OFFICIAL Street View in this phase
          const radius = roadsApiAvailable ? 50 : 150;
          const result = await findOfficialStreetView(finalLat, finalLng, apiKey, radius);

          if (!result) {
            return { lat: finalLat, lng: finalLng, available: false, isOfficial: false };
          }

          return {
            lat: Number(result.lat.toFixed(6)),
            lng: Number(result.lng.toFixed(6)),
            available: true,
            date: result.date,
            isOfficial: true
          };
        })()
      );
    }

    // Wait for batch to complete
    const results = await Promise.all(pendingChecks);
    pendingChecks = [];

    // Add valid OFFICIAL locations
    for (const result of results) {
      if (result.available && result.isOfficial && officialLocations.length < targetOfficialCount) {
        const coordKey = `${result.lat.toFixed(4)},${result.lng.toFixed(4)}`;
        if (!usedCoords.has(coordKey)) {
          usedCoords.add(coordKey);
          officialLocations.push({
            lat: result.lat,
            lng: result.lng,
            name: region.name,
            type: "random",
            date: result.date || "Unknown"
          });
        }
      }
    }
  }

  console.log(`Found ${officialLocations.length} official Street View locations (target: ${targetOfficialCount})`);

  // PHASE 3: Fill remaining slots with user-uploaded 360 photos (fallback)
  // If we have 19+ official images, we'll add exactly 1 user-uploaded photo
  // If we have fewer official images, we'll fill with more user-uploaded photos
  const totalNeeded = count;
  const userUploadedNeeded = totalNeeded - officialLocations.length;

  if (userUploadedNeeded > 0) {
    console.log(`Need ${userUploadedNeeded} more locations, searching for user-uploaded 360 photos...`);

    const maxUserAttempts = isLargeRegion ? userUploadedNeeded * 150 : userUploadedNeeded * 30;
    let userAttempts = 0;

    while (userUploadedLocations.length < userUploadedNeeded && userAttempts < maxUserAttempts) {
      userAttempts++;

      let lat, lng;

      if (isLargeRegion) {
        const latBias = Math.pow(Math.random(), 3);
        lat = region.minLat + latBias * (region.maxLat - region.minLat);
        lng = region.minLng + Math.random() * (region.maxLng - region.minLng);
      } else {
        lat = region.minLat + Math.random() * (region.maxLat - region.minLat);
        lng = region.minLng + Math.random() * (region.maxLng - region.minLng);
      }

      const initialLat = Number(lat.toFixed(6));
      const initialLng = Number(lng.toFixed(6));

      // Search for ANY imagery including user-uploaded
      const result = await findAnyStreetView(initialLat, initialLng, apiKey, 100);

      if (result) {
        const coordKey = `${result.lat.toFixed(4)},${result.lng.toFixed(4)}`;
        if (!usedCoords.has(coordKey)) {
          usedCoords.add(coordKey);
          userUploadedLocations.push({
            lat: result.lat,
            lng: result.lng,
            name: region.name,
            type: result.isOfficial ? "random" : "user360",
            date: result.date || "Unknown"
          });
        }
      }
    }

    console.log(`Found ${userUploadedLocations.length} user-uploaded 360 locations (needed: ${userUploadedNeeded})`);
  }

  // Combine: official first, then user-uploaded
  const allLocations = [...officialLocations, ...userUploadedLocations];

  console.log(`Total locations found: ${allLocations.length} (${officialLocations.length} official, ${userUploadedLocations.length} user-uploaded)`);
  return allLocations;
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/global-showcase", async (req, res) => {
    try {
      const apiKey = process.env.GOOGLE_MAPS_API_KEY || "";
      if (!apiKey) {
        return res.status(500).json({
          error: "API key not configured"
        });
      }

      // Curated list of 20 cities from 20 different countries (primary list)
      const showcaseCities = [
        'tokyo',        // Japan
        'paris',        // France
        'newyork',      // USA
        'london',       // UK (duplicate key exists, last one wins = London, UK)
        'sydneyau',     // Australia
        'toronto',      // Canada
        'dubai',        // UAE
        'singapore',    // Singapore
        'barcelona',    // Spain
        'amsterdam',    // Netherlands
        'rome',         // Italy
        'berlin',       // Germany
        'saopaulo',     // Brazil
        'mexico',       // Mexico
        'bangkok',      // Thailand
        'seoul',        // South Korea
        'istanbul',     // Turkey
        'vienna',       // Austria
        'prague',       // Czech Republic
        'cairo'         // Egypt
      ];

      // Backup cities with good Street View coverage (different countries)
      const backupCities = [
        'madrid',       // Spain (backup)
        'mumbai',       // India
        'milan',        // Italy (backup)
        'losangeles',   // USA (backup)
        'vancouver',    // Canada (backup)
        'melbourne',    // Australia (backup)
        'hongkong',     // Hong Kong
        'zurich',       // Switzerland
        'stockholm',    // Sweden
        'helsinki',     // Finland
        'copenhagen',   // Denmark
        'oslo',         // Norway
        'dublin',       // Ireland
        'brussels',     // Belgium
        'lisbon'        // Portugal
      ];

      const allLocations = [];
      const maxAttempts = 100; // Increased to ensure we can fill to 20
      let attempts = 0;

      // Try primary showcase cities first
      for (const cityKey of showcaseCities) {
        if (allLocations.length >= 20) break;
        attempts++;

        const region = GLOBAL_REGIONS[cityKey as keyof typeof GLOBAL_REGIONS];
        if (region) {
          const locations = await generateRandomCoordinates(region, 1, apiKey);
          if (locations.length > 0) {
            allLocations.push(...locations);
          }
        }
      }

      // If we don't have 20 yet, use backup cities
      let backupIndex = 0;
      while (allLocations.length < 20 && attempts < maxAttempts && backupIndex < backupCities.length) {
        const cityKey = backupCities[backupIndex];
        backupIndex++;
        attempts++;

        const region = GLOBAL_REGIONS[cityKey as keyof typeof GLOBAL_REGIONS];
        if (region) {
          const locations = await generateRandomCoordinates(region, 1, apiKey);
          if (locations.length > 0) {
            allLocations.push(...locations);
          }
        }
      }

      // Final fallback: if still under 20, keep sampling from well-covered cities
      const wellCoveredCities = ['tokyo', 'paris', 'newyork', 'london', 'toronto',
                                 'vancouver', 'losangeles', 'amsterdam', 'berlin', 'barcelona'];
      let fallbackIndex = 0;
      while (allLocations.length < 20 && attempts < maxAttempts) {
        const cityKey = wellCoveredCities[fallbackIndex % wellCoveredCities.length];
        fallbackIndex++;
        attempts++;

        const region = GLOBAL_REGIONS[cityKey as keyof typeof GLOBAL_REGIONS];
        if (region) {
          const locations = await generateRandomCoordinates(region, 1, apiKey);
          if (locations.length > 0) {
            allLocations.push(...locations);
          }
        }
      }

      // Emergency fallback: If still under 20 after all attempts, use hard-coded guaranteed locations
      // This is the absolute last resort that guarantees we always have exactly 20 locations
      const emergencyLocations = [
        { name: "Times Square, New York", lat: 40.758, lng: -73.9855, type: "random" },
        { name: "Eiffel Tower, Paris", lat: 48.8584, lng: 2.2945, type: "random" },
        { name: "Shibuya Crossing, Tokyo", lat: 35.6595, lng: 139.7004, type: "random" },
        { name: "Tower Bridge, London", lat: 51.5055, lng: -0.0754, type: "random" },
        { name: "CN Tower, Toronto", lat: 43.6426, lng: -79.3871, type: "random" },
        { name: "Stanley Park, Vancouver", lat: 49.3017, lng: -123.1414, type: "random" },
        { name: "Hollywood Sign, LA", lat: 34.1341, lng: -118.3215, type: "random" },
        { name: "Dam Square, Amsterdam", lat: 52.3731, lng: 4.8932, type: "random" },
        { name: "Brandenburg Gate, Berlin", lat: 52.5163, lng: 13.3777, type: "random" },
        { name: "La Sagrada Familia, Barcelona", lat: 41.4036, lng: 2.1744, type: "random" }
      ];

      let emergencyCount = 0;
      while (allLocations.length < 20) {
        // Use modulo to cycle through emergency locations, ensuring we always reach exactly 20
        allLocations.push(emergencyLocations[emergencyCount % emergencyLocations.length]);
        emergencyCount++;
      }

      console.log(`Global showcase generated: ${allLocations.length} locations (target: 20, attempts: ${attempts}, emergency: ${emergencyCount})`);

      res.json({
        locations: allLocations,
        apiKey
      });
    } catch (error) {
      console.error("Error generating global showcase:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/generate-locations", async (req, res) => {
    try {
      const result = generateLocationsSchema.safeParse(req.body);

      if (!result.success) {
        return res.status(400).json({
          error: "Invalid request",
          details: result.error.errors
        });
      }

      const { location } = result.data;
      console.log("Searching for location:", location);

      const apiKey = process.env.GOOGLE_MAPS_API_KEY || "";
      if (!apiKey) {
        return res.status(500).json({
          error: "API key not configured"
        });
      }

      // First try to find in predefined regions
      let region = findRegion(location);
      console.log("Found in predefined regions:", region ? region.name : "NOT FOUND");

      // If not found, check fuzzy matching and geocoding
      let suggestion: string | undefined = undefined;
      let geocodedFromTypo = false;
      if (!region) {
        const closestMatch = findClosestRegion(location);

        // For short queries (possible country names) or low-confidence matches, try geocoding first
        // This prevents "india" from suggesting "Indianapolis" instead of geocoding to India
        const shouldTryGeocodingFirst = location.length <= 15 || (closestMatch && closestMatch.score < 0.85);

        if (shouldTryGeocodingFirst) {
          console.log("Attempting geocoding first for:", location);
          region = await geocodeLocation(location, apiKey);
          console.log("Geocoded region:", region ? region.name : "FAILED");

          // Check if geocoding corrected a typo (region name is different from input)
          if (region) {
            const normalizedInput = location.toLowerCase().replace(/\s+/g, '').replace(/[^a-z]/g, '');
            const normalizedRegion = region.name.toLowerCase().replace(/\s+/g, '').replace(/[^a-z]/g, '');
            // If the input doesn't closely match the result, it was likely a typo correction
            const inputInRegion = normalizedRegion.includes(normalizedInput) || normalizedInput.includes(normalizedRegion);
            const similarity = 1 - (levenshteinDistance(normalizedInput, normalizedRegion) / Math.max(normalizedInput.length, normalizedRegion.length));

            if (!inputInRegion && similarity < 0.85) {
              geocodedFromTypo = true;
              suggestion = region.name;
              console.log(`Geocoding corrected typo: "${location}" -> "${suggestion}" (similarity: ${similarity.toFixed(2)})`);

              return res.json({
                suggestion,
                message: `Did you mean "${suggestion}"? Click to search for the corrected location.`
              });
            }
          }
        }

        // If geocoding failed and we have a good fuzzy match, suggest it
        if (!region && closestMatch && closestMatch.score >= 0.6) {
          suggestion = closestMatch.region.name;
          console.log(`Possible typo detected. Suggesting: ${suggestion} (score: ${closestMatch.score.toFixed(2)})`);

          return res.json({
            suggestion,
            message: `Did you mean "${suggestion}"? Please check your spelling or try another location.`
          });
        }

        // Final fallback: try geocoding if we haven't already
        if (!region && !shouldTryGeocodingFirst) {
          console.log("Attempting geocoding as fallback:", location);
          region = await geocodeLocation(location, apiKey);
          console.log("Geocoded region:", region ? region.name : "FAILED");

          // Also check for typo correction in fallback case
          if (region) {
            const normalizedInput = location.toLowerCase().replace(/\s+/g, '').replace(/[^a-z]/g, '');
            const normalizedRegion = region.name.toLowerCase().replace(/\s+/g, '').replace(/[^a-z]/g, '');
            const inputInRegion = normalizedRegion.includes(normalizedInput) || normalizedInput.includes(normalizedRegion);
            const similarity = 1 - (levenshteinDistance(normalizedInput, normalizedRegion) / Math.max(normalizedInput.length, normalizedRegion.length));

            if (!inputInRegion && similarity < 0.85) {
              suggestion = region.name;
              console.log(`Geocoding corrected typo: "${location}" -> "${suggestion}" (similarity: ${similarity.toFixed(2)})`);

              return res.json({
                suggestion,
                message: `Did you mean "${suggestion}"? Click to search for the corrected location.`
              });
            }
          }
        }
      }

      if (!region) {
        return res.status(404).json({
          error: "Location not found",
          message: "Could not find this location in Canada. Try searching for cities like Vancouver, Toronto, Montreal, or provinces like Alberta, Ontario, Quebec"
        });
      }

      const locations = await generateRandomCoordinates(region, 20, apiKey);

      if (locations.length === 0) {
        return res.status(404).json({
          error: "No Street View locations found",
          message: "Could not find any Street View coverage in this area. Try a different location."
        });
      }

      res.json({
        locations,
        apiKey,
        regionName: region.name
      });
    } catch (error) {
      console.error("Error generating locations:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
