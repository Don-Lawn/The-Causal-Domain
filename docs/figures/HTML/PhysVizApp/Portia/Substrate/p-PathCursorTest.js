// p-PathCursorTest.js
import { PathCursor } from "./p-PathCursor.js";

const cursor = new PathCursor(
{
    God:
    {
        aspects:
        {
            Identity:
            {
                className: "Identity"
            }
        }
    }
});

cursor.followPath([
    "God",
    "aspects",
    "Identity"
]);

console.log(cursor.getCurrent());

console.log(cursor.getSlice());
