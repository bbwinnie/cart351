# Emotion Garden - CART-351-MINI-PROJECTS
WEINI WANG

Emotion garden is an interactive website where people can express their feelings by turning them into flowers. Each flower represents an emotion, and its color,size, and rotation speed change based on the feeling and its intensity. 

## Project Description 

Emotion Garden is a continuation of my Mini Project One. I wanted to create a website where people could expresss their emotions. We experience many different feelings, but sometimes we do not want to share them with our friends or family. Some feeling are difficult to explain, and sometimes we do not know how to deal with them. I believe that when we talk about our emotions or write them down, we give them an outlet, although expressing our feelings may not solve the problems we are facing, it may help us feel less overwhelmed and understand ourslves better. This idea became the motivation behind my project.

I chose flowers to represent emotions becuase flowers come in different shapes and colors. In my garden, users can choose from six emotions: happiness, sadness, anxiety, calmness, angry and hope. They can record the intensity of their feelings and leave a not if they want. Each emotion becomes a flower, and it's intensity influences its size. I do no want to divide emotions into good and bad categories. Even uncomfortable feelings deserve a place in the garden. By turning every emotion into a flower, I want to encourage users to express and accept their feelings rather than hide them. 

For the second versin, I wanted to explore the relationship between personal and collective emotions.I divided the project into a public garden and a personal garden. In the public garden, users can see flowers planted by different people. When they select a flower, nearby flowers repressenting the same emotion are highlighted. User can also recognize their own flowers through a different background. I hop these interactions remind people that they are not alone in experiencing certain feelings. In the personal garden, their emotional records become part of a growing plant. As users record more emotions, the plant develpos more branches. THis represents how different emotional experiences accumulate over time and become part of personal growth.

Nature was an important source of inspiration for my visual design. I associate rain with sadness, wind with anxiety, and sunrise with hope. I developed six weather effects based on these associations. The weather also reflects the average intensity of emotional records in the database. I adapted ideas from my previous data visuallization exercise to create these effects. For the personal garden, I explored The Coding Train's L-system example, which inspired mw to use a branching plant to represent emotional history. I created pixel art flowers to give each emotion its own visual identity.

Through this project, I hope to create a welcoming experience instead of presenting emotional records only through numbers or charts. The soft colors, moving flowers, and changing weather are intended to make the garden feel alive. Emotion Garden is not designed to diagnose mental health conditions or replace professional support. Instead, it offers a creative way to express emotions, reflect on past experiences, and recognize shared feelings. I hopw users can understadn that difficult emotions are also natural part of life and they every feeling deserves a place to grow.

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

-[CP1 - Getting Portions of an Image](https://editor.p5js.org/jeffThompson/sketches/oLiww5UE9) - Reference for  divide an image into horizontal slices 

-[Fractal Trees - L-System](https://editor.p5js.org/codingtrain/sketches/QmTx-Y_UP) - Reference for L-System and Turtle Graphics

- [Aseprite](https://www.aseprite.org/) - create the pixel art flowers, leaves, and grass tiles for my Emotion Garden.


