/* Slot keys use persistent boss IDs. Catalog IDs never depend on slot order. */
const kijinSlotKeys=(()=>{
 const config=Object.freeze({
  2:{rate:.30,guarantee:5,region:'洞窟',label:'晶石の鍵',keys:[{id:7,catalog:3,name:'晶石の鍵・鉱脈'},{id:12,catalog:4,name:'晶石の鍵・晶洞'}]},
  3:{rate:.30,guarantee:5,region:'霜の峠',label:'霜晶の鍵',keys:[{id:25,catalog:9,art:7,name:'霜晶の鍵・大猪'},{id:26,catalog:10,art:12,name:'霜晶の鍵・山熊'}]},
  4:{rate:.15,guarantee:6,region:'冥界',label:'冥界の鍵',keys:[{id:8,catalog:5,name:'冥界の鍵・影王'},{id:17,catalog:6,name:'冥界の鍵・渡し守'},{id:18,catalog:7,name:'冥界の鍵・骸冠'}]}
 });
 const slotFor=new Map(),keyFor=new Map();
 const maxSlots=Object.keys(config).length+1,latestSchema=2;
 for(const [slot,{keys}] of Object.entries(config))for(const key of keys){slotFor.set(key.id,Number(slot));keyFor.set(key.id,key)}
 function normalize(value,opened=0){
  const held={},misses={};
  for(const [id,slot] of slotFor){
   if(slot<=opened)continue;
   if(value?.held?.[id]===true)held[id]=true;
   else if(Number.isSafeInteger(value?.misses?.[id])&&value.misses[id]>0)misses[id]=Math.min(config[slot].guarantee-1,value.misses[id]);
  }
  return {held,misses};
 }
 function restore(progress,opened){
  const state=normalize(progress.slotKeys,opened);
  // In older saves an open third slot means all three Underworld keys were already spent.
  if(opened===3&&progress.cardSlotRules!==latestSchema)for(const {id} of config[4].keys){state.held[id]=true;delete state.misses[id]}
  return state;
 }
 function roll(progress,trailIndex,route,rand=Math.random){
  const slot=slotFor.get(trailIndex);
  if(!slot||Number(progress?.openedCardSlots||0)>=slot)return null;
  if(route!=='trail'&&(route!=='bossHunt'||!(progress.dungeonClears?.underworld>0)))return null;
  const state=progress.slotKeys=normalize(progress.slotKeys,progress.openedCardSlots);
  if(state.held[trailIndex])return null;
  const rule=config[slot],wins=(state.misses[trailIndex]||0)+1;
  if(wins>=rule.guarantee||rand()<rule.rate){
   state.held[trailIndex]=true;delete state.misses[trailIndex];
   return keyFor.get(trailIndex);
  }
  state.misses[trailIndex]=wins;
  return null;
 }
 function has(progress,id){
  const slot=slotFor.get(id);
  return Boolean(slot&&(Number(progress?.openedCardSlots||0)>=slot||progress?.slotKeys?.held?.[id]===true));
 }
 function count(progress,slot){return config[slot]?.keys.filter(({id})=>has(progress,id)).length??0}
 function ready(progress,slot){
  return Boolean(config[slot]&&Number(progress?.openedCardSlots||0)<slot&&count(progress,slot)===config[slot].keys.length);
 }
 function consume(progress,slot){
  if(!ready(progress,slot))return false;
  const state=progress.slotKeys=normalize(progress.slotKeys,progress.openedCardSlots);
  for(const {id} of config[slot].keys){delete state.held[id];delete state.misses[id]}
  return true;
 }
 return {config,maxSlots,latestSchema,keyFor,normalize,restore,roll,has,count,ready,consume};
})();
globalThis.kijinSlotKeys=kijinSlotKeys;
