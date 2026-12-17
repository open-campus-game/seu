// In restricted browser windows keep checkpoints available for the current session.
const memory=new Map()
export const storage={
 getItem(key){
  if(memory.has(key))return memory.get(key)
  try{return localStorage.getItem(key)}catch{return null}
 },
 setItem(key,value){
  memory.set(key,value)
  try{localStorage.setItem(key,value)}catch{}
 },
 removeItem(key){
  memory.set(key,null)
  try{localStorage.removeItem(key)}catch{}
 }
}
export function readJSON(key,valid){
 try{
  const value=JSON.parse(storage.getItem(key))
  if(valid(value))return value
 }catch{}
 return null
}
