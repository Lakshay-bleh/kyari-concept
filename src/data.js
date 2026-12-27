/* Names, care lines and links as on kyari.co, 27 December 2026. `light` and `water` are whole sentences copied from each page's own Plant Care Guide. */
const K='https://kyari.co/products/'
export const SPOTS=[
 {id:'sill',name:'Sunny sill',tag:'Sunny sill',at:'On the sunny sill'},
 {id:'stool',name:'Beside the window',tag:'By the window',at:'Beside the window'},
 {id:'trunk',name:'Middle of the room',tag:'Mid-room',at:'In the middle of the room'},
 {id:'shelf',name:'Dim shelf',tag:'Dim shelf',at:'On the dim shelf'}]
/* rare: the page asks for a long gap or fully dry soil, so it suits someone who forgets */
export const PLANTS=[
 {id:'jade',spot:0,rare:1,name:'Lucky Jade Plant',short:'Jade',href:K+'the-jade-plant',light:'Keep in bright direct sunlight for 4–6 hours daily; morning sun is ideal.',water:'Water every 10–15 days and only when the topsoil is completely dry.'},
 {id:'fiddle',spot:0,name:'Fiddle Fig Plant',short:'Fiddle fig',href:K+'fiddle-fig-plant',light:'2–4 hours of morning sun helps vibrant leaf color. Avoid harsh afternoon sun to prevent leaf burn.',water:'Water when the top 2–3 cm of soil feels dry. Reduce watering in winter.'},
 {id:'areca',spot:1,name:'Areca Palm Plant',short:'Areca palm',href:K+'areca-palm-plant',light:'Provide 4–6 hours of bright indirect light daily. Tolerates mild morning sun.',water:'Keep soil evenly moist, not soggy. Reduce watering during winter.'},
 {id:'syngonium',spot:1,rare:1,name:'Syngonium Pixie White Plant',short:'Syngonium',href:K+'syngonium-pixie-white-butterfly',light:'Prefers bright, indirect light to maintain vibrant variegation. Avoid harsh direct sun.',water:'Water every 1–2 weeks; let topsoil dry between waterings.'},
 {id:'croton',spot:1,name:'Croton Petra',short:'Croton',href:K+'croton-petra-with-zen-metal-self-watering-pot',light:'Loves bright, indirect light for best colour.',water:'Water when the topsoil feels dry. Avoid soggy roots.'},
 {id:'anthurium',spot:1,name:'Anthurium Red Plant',short:'Anthurium',href:K+'anthurium-red-live-indoor-plant-with-self-watering-pot',light:'Bright, indirect light is ideal.',water:'Water when the top inch of soil feels dry.'},
 {id:'money',spot:2,rare:1,name:'Golden Money Plant',short:'Money plant',href:K+'golden-money-plant-with-self-watering-pot',light:'Provide 3–5 hours of bright indirect light daily; tolerates medium to low light but avoid harsh afternoon sun.',water:'Water approx. 150–200 ml only when the top 1–2 inches of soil feel dry.'},
 {id:'peace',spot:2,name:'Peace Lily Plant',short:'Peace lily',href:K+'peace-lily-plant',light:'Provide 3–5 hours of bright indirect light daily; tolerates medium indoor light. Avoid direct sunlight.',water:'Keep soil lightly moist, never waterlogged.'},
 {id:'calathea',spot:2,name:'Calathea Rufibarba Plant',short:'Calathea',href:K+'calathea-rufibarba-plant-with-self-watering-pot',light:'Medium to bright indirect light; no harsh sun.',water:'Keep soil lightly moist, not soggy.'},
 {id:'spider',spot:2,name:'Spider Plant',short:'Spider plant',href:K+'spider-plant',light:'Can tolerate low to moderate indoor light but grows best near bright windows.',water:'Keep soil slightly moist but avoid overwatering.'},
 {id:'zz',spot:3,rare:1,name:'ZZ Plant',short:'ZZ',href:K+'zamioculcas-zamiifolia-zz-plant-1',light:'Tolerates low indoor light but grows faster in brighter conditions. Avoid harsh direct sunlight.',water:'Water approx. 100 ml (4–6 inch pot) only when soil is completely dry from top to bottom.'},
 {id:'snake',spot:3,rare:1,name:'Golden Hahnii Snake Plant',short:'Snake plant',href:K+'golden-hahnii-snake-plant-with-self-watering-pot',light:'Low to bright indirect light',water:'Water only when soil is completely dry'},
 {id:'aglaonema',spot:3,name:'Aglaonema Lipstick Plant',short:'Aglaonema',href:K+'aglaonema-red-lipstick-plant',light:'Tolerates medium to low indoor light. Avoid direct sunlight to prevent fading or scorching of red leaf edges.',water:'Keep slightly moist; never soggy. Avoid prolonged complete dryness.'},
 {id:'chamaedorea',spot:3,name:'Chamaedorea Palm Plant',short:'Chamaedorea palm',href:K+'chamaedorea-palm-plant',light:'Bright indirect light preferred. Tolerates low to medium light. Avoid harsh direct sunlight.',water:'Water when top 2–3 cm soil feels dry.'}]
