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
//Edward.as("Children").addMember(Don);
//Edward.as("Children").addMember(noone);

let envFactory= new SmartFactory ("Envelope");
let env = await envFactory.build();
let test = new Collection ("test");
test.setStart(Edward);
env.as("").addMember(Edward);
env.as("Collection").addMember(noone);
env.as("Collection").addMember(Don);
Relation.LinkVerticesDirectly(Edward, "Father", noone, "Daughter");
Relation.LinkVerticesDirectly(Edward, "Father", Don, "Son");
const it = test.getIterator();
let member = it.currentPos;
console.log("Member: ", member.as("Identity").name);
const ch = it.moveByRole("Child");

//it.moveByRole("Child");