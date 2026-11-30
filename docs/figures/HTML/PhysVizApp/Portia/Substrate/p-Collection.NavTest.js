import { Registry } from "./p-Registry.js";
import { SmartFactory } from "./p-SmartFactory.js";
import { Collection } from "./p-Collection.js";
import { Relation } from "./p-Relation.js";

Registry.initialise();

let sfThing = new SmartFactory("God");

let Edward = await sfThing.MakeGodThing("Ed", "Thing.Person.Man");
let noone = await sfThing.MakeGodThing("Noone", "Thing.Person.Woman",{aspects:{"Child":{cls:"Child"}}});
//await noone.addNewAspect("Child","Child",{aspects: {"Child": "Child"}}  );
let Don = await sfThing.MakeGodThing("Don", "Thing.Person.Man",{aspects:{"Child":{cls:"Child"}}});
//await Don.addNewAspect("Child","Child",null);
Edward.as("Children").addMember(Don);
Edward.as("Children").addMember(noone);

let test = new Collection ("test");
test.setStart(Edward);
test.addMember(Edward);
test.addMember(noone);
test.addMember(Don);
Relation.LinkVerticesDirectly(Edward, noone, "Child", "Parent");
Relation.LinkVerticesDirectly(Edward, noone, "Child", "Parent");
const it = test.getIterator();
let member = it.currentPos;
console.log("Member: ", member.as("Identity").name);
const ch = it.moveByRole("Child");

//it.moveByRole("Child");