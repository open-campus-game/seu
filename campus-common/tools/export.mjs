import {geometry} from '../geometry.js'
import {sites} from '../buildings.js'
const {batches}=geometry()
console.log(JSON.stringify([...batches.values()].map(({id,g,c,matrices})=>({
 name:sites[id]?.[0]??('细节'+id),color:c,points:Array.from(g.attributes.position.array),faces:Array.from(g.index.array),instances:matrices.map(m=>m.elements)
}))))
