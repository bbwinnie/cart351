"use strict"

/**
 * Emotion Garden(p5+js +flask)
 * Each feeling becomes a flower. its intensity change the flower's 
 * color,size,and spinning speed.
 * 
 * Visual references used while making the garden: 
 * - flowers by son :https://editor.p5js.org/son/sketches/SkJJxG2Cm 
 * - Moving Grass by maileenb: https://editor.p5js.org/maileenb/sketches/Dlyu4Sp6v
 */

//store the flowers and flowerImages
let flowers = [];
let flowerImages = [];

let selectedFlower = null;
let matchingFlowers = [];

let currentWeather = null;

//store the average intensity of the current weather
let averageWeatherIntensity = 0;

let grassImg;

//set a flower wind speed for each feeling
const feelingSpeed = {
    Happy: 1.2,
    Sad: 0.5,
    Anxious: 2,
    Calm: 0.3,
    Angry: 1.8,
    Hopeful: 0.8
}

const feelingWeather = {
    Happy: "sunny",
    Sad: "rainy",
    Anxious: "windy",
    Calm: "snowy",
    Angry: "stormy",
    Hopeful: "sunrise"
};

//get the slider, the number display from HTML , form toggle button, feelingform , record button, panel form and records panel
const feelingStrength = document.getElementById("feelingStrength");
const strengthValue = document.getElementById("strengthValue");
const toggleForm = document.getElementById("toggleForm");
const feelingPanel = document.getElementById("feelingPanel");
const plantFeeling = document.getElementById("plantFeeling");
const toggleRecords = document.getElementById("toggleRecords");
const recordsPanel = document.getElementById("recordsPanel");
const currentVisitor = document.getElementById("currentVisitor");
const changeVisitor = document.getElementById("changeVisitor");
const weatherLayer = document.getElementById("weatherLayer");

currentVisitor.textContent = localStorage.getItem("visitorName");

changeVisitor.addEventListener("click", function () {
    localStorage.removeItem("visitorName");
})

//update the number when the user moves the slider
feelingStrength.addEventListener("input", function () {
    strengthValue.textContent = feelingStrength.value
})

// open and close for the feeling form
toggleForm.addEventListener("click", function () {
    feelingPanel.classList.toggle("open");
})

//open and close the records panel
toggleRecords.addEventListener("click", function () {
    recordsPanel.classList.toggle("open");
})

//listen for the form submission
plantFeeling.addEventListener("submit", function (event) {

    //stop the page from refreshing
    event.preventDefault();

    //get the name saved on the home page
    let userName = localStorage.getItem("visitorName");

    if (!userName || !userName.trim()) {

        alert("please enter your name on the home page first");
        window.location.href = "/";
        return
    }
    //get the current data and time 
    let currentTime = new Date();
    let timestamp = currentTime.toISOString();
    // console.log(currentTime);

    //get the selected feeling
    let selectedFeeling = document.querySelector('input[name=feeling]:checked');

    //do not plant or save anything if the user did not choose a feeling
    if (!selectedFeeling) {
        alert("please select a feeling!");
        return;
    }

    //get the intensity from the slider
    let intensity = Number(feelingStrength.value);

    //map the intensity(0-10) to the flower's size
    let size = map(intensity, 0, 10, 0.7, 1.4);

    //create new flower object to the flower array
    // the new flower begins at growth 0 and moves through three animation stages:
    // growing -> pulsing -> spinning.
    flowers.push({
        //pick a random position, leaving some space around the canvas edge
        x: random(50, width - 50),
        y: random(50, height - 50),
        growth: 0,
        size: size,
        stage: "growing",

        //control the pulse animation
        pulse: 1,
        pulseDirection: 1,

        //store the emotion information
        isEmotionFlower: true,
        feeling: selectedFeeling.value,
        intensity: intensity,
        note: plantFeeling.querySelector("textarea").value,
        timestamp: timestamp
    });

    //console.log("Total flowers:", flowers.length);

    //collect the feeling informatino to send to the Flask server
    let formData = new FormData();

    //formData holds the same values the user entered in the form
    formData.append("feeling", selectedFeeling.value);
    formData.append("intensity", feelingStrength.value);
    formData.append("note", plantFeeling.querySelector("textarea").value);
    formData.append("timestamp", timestamp);
    formData.append("name", userName.trim());

    //use fetch with POST to save emotion through the flask route
    fetch("/saveEmotion", {
        method: "POST",
        body: formData
    })
        //read the json response returned by flask
        .then(response => response.json())
        .then(data => {
            console.log("emotion saved:", data);

            //only close and reset the form after flask confirms the save
            if (data.saved) {
                feelingPanel.classList.remove("open");

                //reset the form
                plantFeeling.reset();

                //update the slider number
                strengthValue.textContent = feelingStrength.value
            }

        })

})
//console.log(feelingStrength.value);

function preload() {

    grassImg = loadImage("/static/image/grass.png");

    flowerImages = {
        Happy: loadImage("/static/image/happy.png"),
        Sad: loadImage("/static/image/sad.png"),
        Anxious: loadImage("/static/image/anxious.png"),
        Calm: loadImage("/static/image/calm.png"),
        Angry: loadImage("/static/image/angry.png"),
        Hopeful: loadImage("/static/image/hopeful.png"),
    }

}

/**
 * SETUP 
 * create the canvas inside the garden container
*/
function setup() {

    // set the angle unit by degrees.
    angleMode(DEGREES);

    noSmooth();

    console.log("Grass loaded:", grassImg.width, grassImg.height);

    //get the garden container from HTML
    let garden = document.getElementById("p5gardenCanvas");

    //create a canvas with the same size as the container
    let canvas = createCanvas(garden.clientWidth, garden.clientHeight);

    //place the canvas inside the garden container
    canvas.parent("p5gardenCanvas");

    /** Fix the canvas size issus
     * When I first opened the garden page from home, I noticed a large
     * emplty space at the bottom of the canvas. However, the problem disappeared after
     * refreshing the page.
     * I checked the canvas size and used a read border to find the probelm. The container was taller 
     * than the p5.js canvas.
     * I used ResizeObserver to detect changes in the container size and resizecCanvas() to update 
     * the canvas automatically.
     * This fixed the problem without needing to refresh the page.
     *  */
    //watch for changes in the garden container size
    const observer = new ResizeObserver(function () {

        //resize the canvas only when the container size changes
        if (width !== garden.clientWidth || height !== garden.clientHeight) {

            //remember the old canvas size
            let oldWidth = width;
            let oldHeight = height;

            //resize the canvas
            resizeCanvas(garden.clientWidth, garden.clientHeight);

            //update each flower's position
            if (oldWidth > 0 && oldHeight > 0) {
                for (let f of flowers) {
                    f.x = f.x * width / oldWidth;
                    f.y = f.y * height / oldHeight;
                }
            }
        }

    })

    //start observing the garden
    observer.observe(garden);

    //randomly choose the wearther when the garden loads
    let randomFeeling = random(Object.keys(feelingWeather));

    currentWeather = feelingWeather[randomFeeling];

    loadWeatherIntensity("All");

    //load emotions from MongoBD
    loadEmotion();

    setupFeelingFilters();

}

/**
 * Draw
 * Draw the garden and flower
 */
function draw() {

    background('#f6f3e9');

    drawGrass();

    //draw the flowers on top
    drawFlowers();

}

/**
 * set up click event for the feeling filter button
 */
function setupFeelingFilters() {

    //get all feeling filter button
    let filterButtons = document.querySelectorAll(".filterButton");

    for (let button of filterButtons) {
        button.addEventListener("click", function () {
            //get the selected feeling
            let feeling = button.dataset.feeling;

            //choose the weather based on the selected feeling
            let weatherFeeling = feeling;

            if (feeling === "All") {
                weatherFeeling = random(Object.keys(feelingWeather));
            }

            currentWeather = feelingWeather[weatherFeeling];

            //get the average intensity from mongoDB
            loadWeatherIntensity(weatherFeeling);

            //romove the previous active button
            for (let b of filterButtons) {
                b.classList.remove("active");
            }

            //highlight the selected button
            button.classList.add("active");

            //load mmatching flowers
            loadEmotion(feeling);
        })
    }
}

/**
 * get the average intensity of a feeling from mongoDB.
 */
function loadWeatherIntensity(feeling) {
    let url = "/getWeatherIntensity?feeling=" + feeling;

    fetch(url)
        .then(response => response.json())
        .then(data => {

            console.log(data);

            averageWeatherIntensity = data.averageIntensity;

            console.log("Weather:", currentWeather);
            console.log("Average Intensity:", averageWeatherIntensity);

            updateWeather();
        });
}

/**
 * update the weather based on the selected feeling
 */
function updateWeather() {
    //romove the previous weather effect
    weatherLayer.innerHTML = "";

    //reset the background color
    weatherLayer.style.background = "transparent";

    //display the selected weather
    if (currentWeather === "rainy") {
        displayRain();
    } else if (currentWeather === "sunny") {
        displaySunny();
    } else if (currentWeather === "windy") {
        displayWindy();
    } else if (currentWeather === "snowy") {
        displaySnowy();
    } else if (currentWeather === "stormy") {
        displayStormy();
    } else if (currentWeather === "sunrise") {
        displaySunrise();
    }
}

/**
 * rain effect
 * adapted from my exercise III rain visualization
 */

function displayRain(isStormy = false) {

    let rainCount = Math.round(map(averageWeatherIntensity, 0, 10, 20, 200));
    weatherLayer.style.backgroundColor = "rgba(45,65,90,0.2)";

    //loop through all the query results
    for (let i = 0; i < rainCount; i++) {

        //create a raindrop
        let rain = document.createElement("div");
        rain.classList.add("rain");

        if (isStormy) {
            rain.classList.add("stormRain");
        }

        //random location
        let xPos = Math.random() * 100;
        let yPos = Math.random() * 100;

        rain.style.left = xPos + "%";
        rain.style.top = yPos + "%";

        //set the rain height
        let rainHeight = map(averageWeatherIntensity, 0, 10, 10, 35);
        rain.style.height = rainHeight + "px";

        //set the falling speed
        let duration = map(averageWeatherIntensity, 0, 10, 3, 1);

        //create a rondom animation delay
        let delay = Math.random() * 5;

        rain.style.animationDuration = duration + "s";
        rain.style.animationDelay = -delay + "s";

        //add the rain to the weather layer
        weatherLayer.appendChild(rain);
    }
}

/**
 * sunny effect
 * adapted from my exercise III rain visualization
 */
function displaySunny() {

    //set the warm sunlight
    let brightness = map(averageWeatherIntensity, 0, 10, 0.3, 0.8);

    weatherLayer.style.background = "radial-gradient(circle at top right, rgba(255,242,160," + brightness + "),transparent 85%)";

    //set the number of sunlight particles
    let sunnyCount = Math.round(
        map(averageWeatherIntensity, 0, 10, 10, 60)
    );

    //loop through all the query results
    for (let i = 0; i < sunnyCount; i++) {

        //create a sunlight particle
        let sunlight = document.createElement("div");
        sunlight.classList.add("sunlight");

        //random location
        let xPos = Math.random() * 100;
        let yPos = Math.random() * 100;

        sunlight.style.left = xPos + "%";
        sunlight.style.top = yPos + "%";

        //set the falling speed
        let duration = Math.random() * 3 + 2;

        //create a rondom animation delay
        let delay = Math.random() * 4;

        sunlight.style.animationDuration = duration + "s";
        sunlight.style.animationDelay = -delay + "s";

        //add the rain to the weather layer
        weatherLayer.appendChild(sunlight);
    }
}

/**
 * Anxious effect
 * adapted from my exercise III rain visualization
 */
function displayWindy() {

    //set a cool background
    weatherLayer.style.backgroundColor = "rgba(100,120,150,0.15)";

    //set the number of wind particles
    let windCount = Math.round(map(averageWeatherIntensity, 0, 10, 10, 80));

    //loop through all the query results
    for (let i = 0; i < windCount; i++) {

        //create a wind particle
        let wind = document.createElement("div");
        wind.classList.add("wind");

        //random location
        let xPos = Math.random() * 100;
        let yPos = Math.random() * 100;

        wind.style.left = xPos + "%";
        wind.style.top = yPos + "%";

        //set the length of the wind
        let windLength = map(averageWeatherIntensity, 0, 10, 20, 80);

        wind.style.width = windLength + "px";

        //set the wind speed
        let duration = map(averageWeatherIntensity, 0, 10, 5, 1);

        //create a rondom animation delay
        let delay = Math.random() * 5;

        wind.style.animationDuration = duration + "s";
        wind.style.animationDelay = -delay + "s";

        //add the rain to the weather layer
        weatherLayer.appendChild(wind);
    }
}

/**
 * snowy effect
 * adapted from my exercise III rain visualization
 */
function displaySnowy() {

    //set a calm cold background
    weatherLayer.style.backgroundColor = "rgba(220,235,255,0.18)";

    //set the number of snowflakes
    let snowCount = Math.round(map(averageWeatherIntensity, 0, 10, 15, 100));

    //loop through all the query results
    for (let i = 0; i < snowCount; i++) {

        //create a snowflake
        let snowflake = document.createElement("div");
        snowflake.classList.add("snowflake");

        //random location
        let xPos = Math.random() * 100;
        let yPos = Math.random() * 100;

        snowflake.style.left = xPos + "%";
        snowflake.style.top = yPos + "%";

        //set snowflake size
        let snowSize = map(averageWeatherIntensity, 0, 10, 4, 8);
        snowflake.style.width = snowSize + "px";
        snowflake.style.height = snowSize + "px";

        //set slow falling speed
        let duration = map(averageWeatherIntensity, 0, 10, 6, 3.5);

        //create a rondom animation delay
        let delay = Math.random() * 6;

        snowflake.style.animationDuration = duration + "s";
        snowflake.style.animationDelay = -delay + "s";

        //add the rain to the weather layer
        weatherLayer.appendChild(snowflake);
    }
}

/**
 * stormy effect
 * using the same rain effect
 */
function displayStormy() {
    //reuse the rain effect
    displayRain(true);

    //create the lightning layer
    let lightning = document.createElement("div");
    lightning.classList.add("lightning");

    //set the lightning frequency
    let duration = map(averageWeatherIntensity, 0, 10, 12, 6);

    lightning.style.animationDirection = duration + "s";

    weatherLayer.appendChild(lightning);
}

/**
 * sunrise effect
 * warm morning light based on average hopeful intensity
 */
function displaySunrise() {
    //set the brightness of sunrise
    let brightness = map(averageWeatherIntensity, 0, 10, 0.3, 0.8);

    //set a calm cold background
    weatherLayer.style.background = "linear-gradient(to top, rgba(255,232,171,"
        + brightness + ") 0%, rgba(245,184,200,"
        + brightness * 0.6 + ") 28%, rgba(232,196,222,"
        + brightness * 0.2 + ") 55%, transparent 85%)";
    //set the number of sunrise particles
    let sunriseCount = Math.round(
        map(averageWeatherIntensity, 0, 10, 10, 50)
    );

    //loop through all the query results
    for (let i = 0; i < sunriseCount; i++) {

        //create a snowflake
        let sunrise = document.createElement("div");
        sunrise.classList.add("sunrise");

        //random location
        let xPos = Math.random() * 100;
        let yPos = Math.random() * 100;

        sunrise.style.left = xPos + "%";
        sunrise.style.top = yPos + "%";

        //set slow falling speed
        let duration = Math.random() * 4 + 5;

        //create a rondom animation delay
        let delay = Math.random() * 8;

        sunrise.style.animationDuration = duration + "s";
        sunrise.style.animationDelay = -delay + "s";

        //add the rain to the weather layer
        weatherLayer.appendChild(sunrise);
    }
}


/**
 * draw grass
 */
function drawGrass() {

    let tileSize = 64;

    for (let x = 0; x < width; x += tileSize) {
        for (let y = 0; y < height; y += tileSize) {
            image(grassImg, x, y, tileSize, tileSize);
        }
    }
}

/** 
 * flower animation
 * 
 * each new emotion flower goes through three stage. 
 * growing -> plusing -> idle
 * 
 * flower grows, pulses, and then continues 
 * bending naturally in the wind.
 * 
 */
function drawFlowers() {

    //draw everyFlower in the garden
    for (let f of flowers) {

        //only animate flowers in the growing stage new
        if (f.stage == "growing") {

            //make each flower grow slowly
            f.growth = min(f.growth + 0.01, 1);

            //after it reaches full size, switch to the pulsing stage
            if (f.growth >= 1) {
                f.stage = "pulsing";
            }
        }

        //make the flower grow bigger and smaller
        if (f.stage === "pulsing") {

            //change the pulse size
            f.pulse = f.pulse + 0.02 * f.pulseDirection;

            //start shrinking when the flower reaches 2 times its size
            if (f.pulse >= 2) {
                f.pulse = 2;
                f.pulseDirection = -1;
            }

            //start spinning when the flower returns to normal size
            if (f.pulse <= 1) {
                f.pulse = 1;
                f.stage = "idle";
            }
        }

        //calculate the flower size
        let displaySize = f.growth * f.size;

        //apply pulse only to pulsing flowers
        if (f.stage === "pulsing") {
            displaySize = displaySize * f.pulse;
        }

        /**s
         * Pixel flower bend animation
         * 
         * I divided the flower image into horizontal slices
         * and moved each slice using a sine wave.
         * 
         * the bottom stays fixed, while the top mvoes more to create a bending effect.
         * 
         * reference: 
         * p5.js image() divide:
         * https://editor.p5js.org/jeffThompson/sketches/oLiww5UE9?utm_source=chatgpt.com
         * 
         */

        if (f === selectedFlower) {
            displaySize = displaySize * (1 + 0.04 * sin(frameCount * 2));
        }

        let flowerSize = 64 * displaySize;

        //draw the flower with its own growth
        let flowerImg = flowerImages[f.feeling];

        if (selectedFlower !== null && f !== selectedFlower && !matchingFlowers.includes(f)) {

            tint(255, 130);
        }

        drawBendingFlower(flowerImg, f.x, f.y, flowerSize, f.intensity, f.feeling);

        noTint();

        //adding circle for new flower to help user see there flower
        if (f.stage === "growing" || f.stage === "pulsing") {

            push();
            noFill();
            stroke("#d77a91");
            strokeWeight(3);
            circle(f.x, f.y, 150 * f.size);
            pop()
        }
    }
}

function drawBendingFlower(img, x, y, flowerSize, intensity, feeling) {
    push();

    let speed = feelingSpeed[feeling];

    let windStrength = map(intensity, 0, 10, 2, 12);

    //increase flower movement during windy weather
    if (currentWeather === "windy") {
        windStrength = windStrength + averageWeatherIntensity * 2;
    } else if (currentWeather === "stormy") {
        windStrength = windStrength + averageWeatherIntensity * 3;
    }

    //calculate the wind using sine
    let wind = sin(frameCount * speed + x) * windStrength;

    //move the origin to the bottom-left of the flower image
    translate(x - flowerSize / 2, y + flowerSize / 2);

    imageMode(CORNER);

    //divide the image into horizontal slices
    let sliceHeight = 4;

    for (let sy = 0; sy < img.height; sy += sliceHeight) {
        let sh = min(sliceHeight, img.height - sy);

        //0 at the bottom,close to 1 at the top
        let distanceFromButton = (img.height - sy - sh) / img.height;

        //upper slices move more than lower slices
        let sway = wind * distanceFromButton * distanceFromButton;

        let scale = flowerSize / img.height;

        //darw each slice at its new position
        image(img, sway, -flowerSize + sy * scale, flowerSize, sh * scale, 0, sy, img.width, sh);
    };

    pop();
}


// //create 100 flowers across the whole garden
// function createInitialFlowers() {

//     let cols = 10;
//     let rows = 10;

//     //find the size of one grid cell in pixels
//     let cellWidth = width / cols;
//     let cellHeight = height / rows;

//     for (let i = 0; i < 100; i++) {

//         let col = i % cols;
//         let row = floor(i / cols);

//         //chose one random color
//         let randomColor = random(Object.values(feelingColors));

//         //chose random intensity
//         let randomIntensity = random(0.45, 1);

//         //create a lighter or darker version of the selected color
//         let flowerColor = lerpColor(
//             color("#ffffff"),
//             color(randomColor),
//             randomIntensity
//         );

//         flowers.push({
//             x: (col + random(0.25, 0.75)) * cellWidth,
//             y: (row + random(0.25, 0.75)) * cellHeight,
//             size: random(0.7, 1.4),
//             color: flowerColor,
//             growth: 1,
//             speed: randomIntensity,
//             petalCount: int(random(6, 13)),
//             stage: "spinning",
//         });
//     }
// }

// /**
//  * Flower
//  * Draw a flower that grows from small to big.
//  * visual reference:"flower" by son 
//  * https://editor.p5js.org/son/sketches/SkJJxG2Cm
//  * I used this a reference for making flowers from simple shapes.
//  * My version change size, color,petal count and rotation with each feeling.
//  */
// function flower(x, y, growth, flowerColor, speed, petalCount, stage, isEmotionFlower) {

//     //rotate the flower
//     push();
//     translate(x, y);
//     if (stage === "spinning") {
//         rotate(frameCount * speed);

//     }
//     noStroke();

//     //Draw petals based on petalcount
//     fill(flowerColor);
//     for (let i = 0; i < petalCount; i++) {
//         ellipse(0, 20 * growth, 15 * growth, 30 * growth);
//         rotate(360 / petalCount);
//     }
//     pop();

//     push();
//     //Draw the flower center
//     translate(x, y);
//     noStroke();

//     //if followe have data use orange else use yellow
//     if (isEmotionFlower) {
//         fill("#f1c690");
//     } else {
//         fill('#f0eea2');
//     }

//     circle(0, 0, 20 * growth);
//     pop();
// }

//get saved emotions from Flask
function loadEmotion(feeling = "All") {

    let url = "/getMongoEmotions";

    if (feeling != "All") {
        url = url + "?feeling=" + feeling;
    }
    fetch(url)
        .then(response => response.json())
        .then(data => {

            flowers = [];
            selectedFlower = null;
            // console.log(data);

            //create a flower for each saved emotion
            for (let emotion of data.emotions) {

                //get intensity
                let intensity = Number(emotion.intensity);

                //map the intensity(0-10) to the flower's size
                let size = map(intensity, 0, 10, 0.7, 1.4);

                flowers.push({
                    //repick a random position, leaving some space around the canvas edge
                    x: random(50, width - 50),
                    y: random(50, height - 50),
                    growth: 1,
                    size: size,

                    //recontrol the pulse animation
                    pulse: 1,
                    pulseDirection: 1,

                    //restore the emotion information
                    isEmotionFlower: true,
                    feeling: emotion.feeling,
                    intensity: intensity,
                    note: emotion.note || "",
                    timestamp: emotion.timestamp || ""

                });
            }

            // console.log("Total flowers", flowers.length);
        })
}

/**
 * select a flower when the user clicks on it
 */
function mousePressed() {

    if (mouseX < 0 || mouseX > width || mouseY < 0 || mouseY > height) {
        return;
    }

    //clear the previous selection
    selectedFlower = null;
    matchingFlowers = [];

    for (let i = flowers.length - 1; i >= 0; i--) {

        let f = flowers[i];

        let distance = dist(mouseX, mouseY, f.x, f.y);

        if (distance < 35 * f.size) {
            selectedFlower = f;

            for (let other of flowers) {
                if (other !== selectedFlower && other.feeling === selectedFlower.feeling) {
                    matchingFlowers.push(other);
                }
            }

            matchingFlowers.sort(function (a, b) {
                let distanceA = dist(selectedFlower.x, selectedFlower.y, a.x, a.y);
                let distanceB = dist(selectedFlower.x, selectedFlower.y, b.x, b.y);

                return distanceA - distanceB
            })

            matchingFlowers = matchingFlowers.slice(0, 5);

            break;
        }
    }

}


//show emotion information when the mouse is over a flower
function mouseMoved() {
    let tooltip = document.getElementById("flowerTooltip");

    //hide the tooltip first
    tooltip.style.display = "none";

    //check flower from the last one to the fist
    for (let i = flowers.length - 1; i >= 0; i--) {

        let f = flowers[i];

        //skip background folowers without emotion data
        if (!f.isEmotionFlower) {
            continue;
        }

        //calculate the distance between mouse and flower
        let distance = dist(mouseX, mouseY, f.x, f.y);

        let flowerSize = f.growth * f.size;

        if (f.stage === "pulsing") {
            flowerSize = flowerSize * f.pulse;
        }

        //check if the mouse is over this flower
        if (distance < 35 * flowerSize) {

            //display the saved emotion information
            tooltip.textContent =
                "Feeling:" + f.feeling +
                "\nIntensity:" + f.intensity +
                "\nNote:" + (f.note || "No note") +
                "\nData:" + new Date(f.timestamp).toLocaleString();

            tooltip.style.display = "block";

            // Show the tooltip next to the mouse
            tooltip.style.left = (mouseX + 15) + "px";
            tooltip.style.top = (mouseY + 15) + "px";

            //position the tooltip near the mouse 
            tooltip.style.left = Math.max(8, Math.min(mouseX + 15, width - tooltip.offsetWidth - 8) + "px");

            tooltip.style.top = Math.max(8, Math.min(mouseY + 15, height - tooltip.offsetHeight - 8) + "px");

            break;
        }
    }

}

