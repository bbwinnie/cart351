# Emotion Garden - CART-351-MINI-PROJECTS
Weini Wang

Emotion garden is an interactive website where people can express their feelings by turning them into flowers. Each flower represents an emotion, and its color,size, and rotation speed change based on the feeling and its intensity. 

## Project Description 

Emotion Garden is a continuation of my Mini Project One. I wanted to create a website where people could expresss their emotions. We experience many different feelings, but sometimes we do not want to share them with our friends or family. Some feeling are difficult to explain, and sometimes we do not know how to deal with them. I believe that when we talk about our emotions or write them down, we give them an outlet, although expressing our feelings may not solve the problems we are facing, it may help us feel less overwhelmed and understand ourslves better. This idea became the motivation behind my project.

I chose flowers to represent emotions because flowers come in different shapes and colors. In my garden, users can choose from six emotions: happiness, sadness, anxiety, calmness, angry and hope. They can record the intensity of their feelings and leave a not if they want. Each emotion becomes a flower, and it's intensity influences its size. I do no want to divide emotions into good and bad categories. Even uncomfortable feelings deserve a place in the garden. By turning every emotion into a flower, I want to encourage users to express and accept their feelings rather than hide them. 

For the second versin, I wanted to explore the relationship between personal and collective emotions.I divided the project into a public garden and a personal garden. In the public garden, users can see flowers planted by different people. When they select a flower, nearby flowers repressenting the same emotion are highlighted. User can also recognize their own flowers through a different background. I hop these interactions remind people that they are not alone in experiencing certain feelings. In the personal garden, their emotional records become part of a growing plant. As users record more emotions, the plant develpos more branches. THis represents how different emotional experiences accumulate over time and become part of personal growth.

Nature was an important source of inspiration for my visual design. I associate rain with sadness, wind with anxiety, and sunrise with hope. I developed six weather effects based on these associations. The weather also reflects the average intensity of emotional records in the database. I adapted ideas from my previous data visuallization exercise to create these effects. For the personal garden, I explored The Coding Train's L-system example, which inspired mw to use a branching plant to represent emotional history. I created pixel art flowers to give each emotion its own visual identity.

Through this project, I hope to create a welcoming experience instead of presenting emotional records only through numbers or charts. The soft colors, moving flowers, and changing weather are intended to make the garden feel alive. Emotion Garden is not designed to diagnose mental health conditions or replace professional support. Instead, it offers a creative way to express emotions, reflect on past experiences, and recognize shared feelings. I hopw users can understadn that difficult emotions are also natural part of life and they every feeling deserves a place to grow.

## Project Analysis

When I started Mini Project One, Emotion Garden was a simple website where visitors could plant a flower to express a feeling. I wanted to create a quiet digital space becuase it is not always easy to tell other people how we feel, especially when we are anxious, sad, or angry. My idea was that expressing an emotion could be the first step toward understanding or releasing it. I also hoped that seeing other people with similar feelings could make visitors feel less alone. In the first version, I used the HTML and CSS to build the pages, p5.js to draw flowers and grass, and Flask to save emotion records in a JSON file. On the home page, I used a sine function to make flowers sway from side to side and Bezier curves to draw their curved stems. This helped me practice connecting animation with a web interface. However, the flowers were mostly decorative, and the saved data did not create a strong connection between visitors. I divided the experience into a Collective Garden, where people can explore shared emotions, and My garden, where visitors can see their own emotional history. My goal was not to judge emotions as good or bad, but to give every feeling a visible place in the garden. 

One of my biggest changes was working with MongoDB as well as JSON. I connected Flask to MongoDB so each record could include a visitor's name, feeling, intensity, note, and timestamp. To test the database before there were enough real submissions, I followed the structure of a Python example from our class and wrote a function using the random module. It generated 300 simulated records with different names, feelings, intensities, notes and dates. These were test records, not real visitor's experiences. When I displayed a large number of flowers together, the garden became too crowded. Flowers covered each other, and it was difficult to notice individual emotions. I decided to randomly display up to 200 records at a time. This taught me that data visualization is not simply about showing as much information possible. It also requires decisions about space, clarity, and the user's attention. I wanted to keep data from Mini Project One, so the new website still reads JSON as well as MongoDB. At first, some records appeared twice because the same submission was stored in both places. I use fetch() and Promise.all() in JavaScript to request both sets of records, combine them, and remove duplicates before displaying them. I also used localStorage to save the name entered on the home page. When visitors go to My Garden, JavaScript reads that name and requests the matching records through Flask. This is not a complete login system, but it creates a simple personal experience without asking visitors to enter their names on every page.

The visual design changed almost as much as the database. In Mini Project One, I drew flowers with p5.js shapes such as ellipse(). I learned from that process, but I was not happy with the final appearance, so I redesigned the garden in pixel art. I made six different flower images for Happy, Sad, Anxious, Calm, Angry, and Hopeful. I researched flower meanings as inspiration because I wanted each flower to communicate more than a color label. For example, lavender suggested calmness to me, while snowdrops suggested hope. These meanings are symbolic choices, not fixed definitions of how everyone should feel. Animating the new PNG flowers was surprisingly difficult. When i moved the entire image with sin(), the flower looked as if it was floating. I TRIED shearX(), but it looked like a swing instead of a plant bending in the wind. Finally, I divided each image into horizontal slices and used a sine wave to move the upper slices more than the lower ones. This kept the bottom relatively still while the top moved naturally. I also gave different feelings different wind speeds. Weather became another major part of the emotional expression. I created rain, snow, sunshine, sunrise, wind, and storms, and I used Flask to calculate average intensity from emotion records in MongoDB. JavaScript then uses map() to turn that average into visual values, such as the number or speed of weather particles. In All Feelings, the weather can be random while its strength still responds to the overall average intensity. I had to adjust rain visibility, lightning, and the warm colors of sunrise several times. I also found that using tint() on many sliced flower images slowed the page after a click. Replacing it with Canvas globalAlpha kept the selection effect while making the animation smoother. 

For My Garden, I wanted a person's past feelings to become part of a growing plant. I used an L-system to make branches through repeated string replacement. My rule starts with X and replaces it with F[+X][-X]. In the drawing process, F makes a branch, push and minus signs change its direction, and push() and pop() save and restore the drawing state. The number of emotional records affects how much the plant branches, and each record becomes one flower whose size depends on its intensity. I added an Emotion Timeline with dates, feeling names, intensity bars, and written notes. My first layout placed this panel over the plant, but it hid the flowers, so I changed the page to show the plant on the left and the Timeline on the right. I also connected each Timeline record to its specific flower. When visitors hover over a record, the matching flower blinks. This took several attempts because two records can share the same feeling, but they should not highlight the same flower. Finally, I added a Delete button. Visitors may wish to correct a mistake or remove a private memory, and deleting a record does not mean that the emotion was wrong. JavaScript sends the record to a Flask route, which deletes one matching entry from MongoDB and JSON and reloads the plant. I once typed feelings instead feeling in my Python code, which caused JSON deletion to fail even though MongoDB deletion worked. This small error taught me how important consistent field names are. During development, I learned from class examples, online p5.js references, and AI assistance for some visual materials, coding ideas, and debugging. I still tested the results and made decisions about what supported my concept. More than learning new tools, I learned that technical choices shape how people experience an artwork. I hope Emotion Garden shows that every feeling deserves space to grow. 

### AI Assistance

When creating the bend animation for my pixel art flowers, I first used sin() to make the flowers sway. However, the entire flower moved from side to side, making it look like it was floating in the air. I then tried shearX(), but the movement looked more like a swing than a natural bending motion. ChatGPT suggested using image slicing to solve this problem. I studied Jeff Thompson's example and combined image slicing 
with sin() to create a more natural bending animation. I also used ChatGPT to help me debug my code and understand programming concepts.

## Project Screenshots

1. Home Page
![Home_page](./screenshots/homePages.png)

2. Emotion Garden
![Emotion_Garden](./screenshots/gardenAll.png)

3. Personal Emotion Garden
![Personal_Emotion_Garden](./screenshots/mygarden.png)

4. Weather Visualization

| Sunny — Happy | Rainy — Sad |
| :---: | :---: |
| ![Sunny](screenshots/sunny.png) | ![Rainy](screenshots/rainy.png) |
| Warm sunlight represents happiness. | Falling raindrops represent sadness. |

| Windy — Anxious | Snowy — Calm |
| :---: | :---: |
| ![Windy](screenshots/windy.png) | ![Snowy](screenshots/snowy.png) |
| Strong wind represents anxiety. | Falling snowflakes represent calmness. |

| Stormy — Angry | Sunrise — Hopeful |
| :---: | :---: |
| ![Stormy](screenshots/stormy.png) | ![Sunrise](screenshots/sunrise.png) |
| Heavy rain and lightning represent anger. | Warm morning light represents hope. |

# Course Readings

Onuoha, Mimi. (2016). The Point of Collection. Data & Society.

Steyerl, Hito. (2016). A Sea of Data: Apophenia and Pattern (Mis-)Recognition. e-flux Journal, Issue 72.

# Visual References
[flowers by son](https://editor.p5js.org/son/sketches/SkJJxG2Cm) — Reference for creating flowers using simple shapes in p5.js. 

[moving-grass by maileenb](https://editor.p5js.org/maileenb/sketches/Dlyu4Sp6v) — Reference for gentle plant movement.

[CP1 - Getting Portions of an Image](https://editor.p5js.org/jeffThompson/sketches/oLiww5UE9) - Reference for  divide an image into horizontal slices 

[Fractal Trees - L-System](https://editor.p5js.org/codingtrain/sketches/QmTx-Y_UP) - Reference for L-System and Turtle Graphics

[Aseprite](https://www.aseprite.org/) - create the pixel art flowers, leaves, and grass tiles for my Emotion Garden.


