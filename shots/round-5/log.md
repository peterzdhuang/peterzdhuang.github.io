# Round 5: a toy city in a kid's bedroom

I judge each step myself, against the references in `docs/style/refs-v5/NOTES.md`.

- **C1** = "Does it read at first glance as real toys on a kid's bedroom floor?" It is the main score.
- **Toys** = everything looks like a toy. **Polish** = nothing looks broken or unfinished.
- A step is kept only when C1 goes up, or when C1 holds and another score goes up.
- fps is at 1440x900, double pixels, while walking. "Free" is without the 60 Hz limit. Size is the gzipped total.

| Step | What changed | Opening | Laptop | Inside | Phone | C1 | Toys | Polish | fps (free) | Size | Test | Kept |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | Round 4 as it was | 4 | 3 | 3 | 3 | 3 | 3 | 7 | 60 (245) | 218 kB | pass | - |
| 1 | The bedroom, the play rug, toy materials | 8 | 4 | 3 | 3 | 5 | 4 | 7 | 60 (216) | 227 kB | pass | yes |
| 2 | All 20 houses are real toys, warm light from the hall | 9 | 5 | 4 | 4 | 6 | 6 | 7 | 60 (224) | 227 kB | pass | yes |
| 3 | Streets, market, cars and people are toys, and the camera comes close | 9 | 8 | 6 | 7 | 8 | 8 | 8 | 60 (198) | 233 kB | pass | yes |
| 4 | Rooms like a doll's house, and the toys come alive | 9 | 8 | 8 | 8 | 8 | 9 | 8 | 60 (215) | 238 kB | pass | yes |
| 5 | Shiny plastic mirrors the window, and the camera sees more of the bedroom | 9 | 9 | 8 | 9 | 9 | 9 | 8 | 60 (207) | 238 kB | pass | yes |
| 6 | Signs, buttons and cards are toys too, and rooms sit in the bedroom | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 60 (201) | 239 kB | pass | yes |

## Notes

**1.** The opening now reads as a bedroom at once: window with a moon, quilt, bear, toy chest, nightlight, wooden train, name blocks.
Up close it is still the city of round 4. The houses, trees, lamps, cars and people do not look like toys yet.

**2.** Every house is now something you could pick up: stacked blocks, cardboard boxes, a ring tower, real books, a shoe box, a coffee tin, a milk carton, letter blocks, a shape sorter.
They read as toys in the opening and in every street. The market is still a cute game city, because trees, lamps, stalls, cars and people have not changed. The rooms have not changed either.

**3.** Two things made the difference. First, everything in the street now has a real size you know: pencils hold the lamps, buttons lie on the lawn, a thimble is the bin,
paper umbrellas stand over the market, the market floor is a jigsaw puzzle. Cars are tin, and people are peg dolls, all with a turning key.
Second, the camera. From far away all of this was too small to see. Now it is close, with a wide lens (56 degrees) and a slope of 38 degrees, like a phone held near the floor, and the bedroom shows behind the city.
Weak spots: the rooms still have normal furniture, and on a phone the top of the picture is too soft.

**4.** All 20 rooms are now made of things from around the house: beds are matchboxes, tables stand on thread reels or dice, chairs are buttons, floors are lolly sticks, pictures are postage stamps.
The toys are awake: the bear waves and looks at you, a tin robot marches, a rabbit pops out of the chest, dominoes fall and stand up again, the name blocks hop, a crayon draws by itself,
marbles roll down the Confluent tower, boats rock, and a big golden key turns on the roof of Peter's house. Phones now see more of the city sharp.
Weak spot: next to the references, plastic up close looks too dull. Real toys show small sharp reflections of the window. That is why C1 stays at 8.

**5.** The camera did more than the shine. It now looks down at 32 degrees instead of 38, through a 60 degree lens, so the quilt, the toy chest and the nightlight stand behind every street.
Hair, cups and roofs now mirror the six panes of the window. On the floor boards this looked like fog, so there it is only a hint.
Two bugs showed up. A waiting car could pin you to a wall, and then a clicked walk ended too early: 1 trip in 40 before, none in 1,800 simulated trips now.
And with the lower camera the end-to-end test failed once, because a worker stood so close to the PCL door that the sign offered a chat instead of the door. The worker moved, the test did not change.
Weak spot: the signs and buttons on top of the city still look like a normal web page.

**6.** What lies on top of the city is a toy now, too: your name is magnet letters, hints are torn paper tape, signs are wooden blocks, chats are felt patches,
and a card is the back of a toy box with a hole to hang it up. The words on the cards did not change.
Rooms sit in the bedroom as well. The view inside is lower and wider, so the floor and the toy chest show behind the walls, and neighbours are cut exactly along the room, so nothing hangs in front of it.
The view now follows you to every edge of the rug. Before, the closer camera lost you in the south-east corner. Out there you now see the bunny slippers, the train track and the big blocks.
Weak spot: all of this was only looked at in Chromium on one fast Mac. Real phones, Safari, Firefox and slow laptops are not tested.

**The loop stops here:** C1 is 9 on two steps in a row.
