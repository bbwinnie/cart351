"use strict";

/**
 * My Garden
 * Display the current visitor's emotion history
 * as a growing pixel plant.
 */


let grassImg;
let flowerImages = [];
let myEmotions = [];
let leafImg;
let hoveredEmotion = null;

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

currentVisitor.textContent = localStorage.getItem("visitorName");

changeVisitor.addEventListener("click", function () {
    localStorage.removeItem("visitorName");
})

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

    leafImg = loadImage("/static/image/leave.png")
}

//open and close the records panel
toggleRecords.addEventListener("click", function () {
    recordsPanel.classList.toggle("open");
})

// open and close for the feeling form
toggleForm.addEventListener("click", function () {
    feelingPanel.classList.toggle("open");
})

//update the number when the user moves the slider
feelingStrength.addEventListener("input", function () {
    strengthValue.textContent = feelingStrength.value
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

                //reload personal emotions after saving
                loadMyEmotion();
            }

        })

})

/**
 * SETUP 
 * create the canvas inside the garden container
*/
function setup() {

    //get the garden container from HTML
    let garden = document.getElementById("p5gardenCanvas");

    //create a canvas with the same size as the container
    let canvas = createCanvas(garden.clientWidth, garden.clientHeight);

    //place the canvas inside the garden container
    canvas.parent("p5gardenCanvas");

    noSmooth();

    //watch for changes in the garden container size
    const observer = new ResizeObserver(function () {

        //resize the canvas only when the container size changes
        if (width !== garden.clientWidth || height !== garden.clientHeight) {

            //resize the canvas
            resizeCanvas(garden.clientWidth, garden.clientHeight);

        }

    })

    //start observing the garden
    observer.observe(garden);

    loadMyEmotion();

}


/**
 * Draw
 * Draw the garden and flower
 */
function draw() {

    background('#f6f3e9');

    drawGrass();

    drawPlant();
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


function loadMyEmotion() {

    //get the visitor's name from localStorage
    let userName = localStorage.getItem("visitorName");

    if (!userName) {
        return;
    }

    //request the visitor's emotions from Flask

    Promise.all([
        fetch("/getMyEmotions?name=" + encodeURIComponent(userName.trim()))
            .then(response => response.json()),

        fetch("/getEmotions")
            .then(response => response.json())
    ])
        .then(function ([mongoData, jsonData]) {

            //find this visitor's records in json
            let jsonPersonalEmotions = [];

            for (let emotion of jsonData.emotions) {

                if (emotion.name === userName.trim()) {
                    jsonPersonalEmotions.push(emotion);
                }
            }

            //combine mongoDB and JSON records
            let allEmotions = mongoData.emotions.concat(jsonPersonalEmotions);

            //remove duplicate records
            let uniqueEmotions = [];
            let seen = new Set();

            for (let emotion of allEmotions) {

                //create a key to identify the record
                let key = JSON.stringify([
                    emotion.name || "",
                    emotion.feeling,
                    Number(emotion.intensity),
                    emotion.note || "",
                    emotion.timestamp || ""
                ]);

                //add the record only if it is new
                if (!seen.has(key)) {
                    seen.add(key);
                    uniqueEmotions.push(emotion);
                }

            }

            myEmotions = uniqueEmotions;

            //update the personal timeline
            displayMyTimeLine();

            console.log("MongoDB emotions:", mongoData.emotions.length);
            console.log("JSON emotions:", jsonData.emotions.length);
            console.log("display emotions:", myEmotions.length);




        });
}


function generateLSystem(generations) {

    let sentence = "X";

    for (let i = 0; i < generations; i++) {
        sentence = sentence.replaceAll("X", "F[+X][-X]")
    }

    return sentence
}

/**
 * draw the main stem and branches of the personal plant
 */
function drawPlant() {

    //get the number of personal emotions
    let emotionCount = myEmotions.length;

    //start with one generation
    let generations = 1;

    while (Math.pow(2, generations) < emotionCount) {
        generations++;
    }

    //generate the l-system string
    let sentence = generateLSystem(generations);

    //draw the l-system plant
    turtle(sentence, generations);
}

/**
 * draw the plant using turtle graphics
 * based on the Coding train's l-system example
 * https://editor.p5js.org/codingtrain/sketches/QmTx-Y_UP
 */
function turtle(sentence, generations) {


    //update flower position every frame


    let branchLength = Math.min(100, (height - 30) / generations);
    let angle = radians(25 + sin(frameCount * 0.02) * 3);

    push();

    //start at the bottom center
    translate(width / 2, height - 30);
    rotate(radians(1.5) * sin(frameCount * 0.015));

    stroke("#447a4c");
    strokeWeight(7);
    strokeCap(SQUARE);
    noFill();

    //track with emotion we are drawing
    let flowerIndex = 0;

    //read each character
    for (var i = 0; i < sentence.length; i++) {
        var current = sentence.charAt(i);

        if (current == "F") {
            line(0, 0, 0, -branchLength);
            translate(0, -branchLength);
        } else if (current === "X") {
            //check if there is an emtion for this flower
            if (flowerIndex < myEmotions.length) {

                let emotion = myEmotions[flowerIndex];

                //get the image for this feeling
                let flowerImg = flowerImages[emotion.feeling];

                //get the intensity of this emotion
                let intensity = Number(emotion.intensity);

                //map intensity to flower size
                let flowerScale = map(intensity, 0, 10, 0.8, 1.5);

                //calculate the flower size
                let flowerW = 60 * flowerScale;
                let flowerH = 45 * flowerScale;

                if (flowerImg) {
                    push();

                    //draw a short branch for the flower
                    line(0, 0, 0, -branchLength * 0.4);
                    translate(0, -branchLength * 0.4);

                    //draw only the flower head
                    noStroke();
                    imageMode(CENTER);

                    // only blink the flower's timeline record is hovered
                    if (emotion === hoveredEmotion) {

                        // Blink the corresponding flower
                        if (floor(frameCount / 15) % 2 === 0) {
                            image(flowerImg, 0, 0, flowerW, flowerH, 0, 0, 64, 43);
                        }

                    } else {

                        // Draw all other flowers normally
                        image(flowerImg, 0, 0, flowerW, flowerH, 0, 0, 64, 43);
                    }

                    // image(flowerImg, 0, 0, flowerW, flowerH, 0, 0, 64, 43);

                    // //restore opacity
                    // drawingContext.globalAlpha = 1;

                    pop();

                }

                //move to the next emtion
                flowerIndex++;
            } else {
                push();
                noStroke();
                imageMode(CENTER);
                image(leafImg, 0, 0, 45, 45);
                pop();
            }

        } else if (current == "+") {
            rotate(angle);
        } else if (current == "-") {
            rotate(-angle)
        } else if (current == "[") {
            push();
        } else if (current == "]") {
            pop();
        }
    }

    pop();
}

/**
 * display the visitor's emotion timeline
 */
function displayMyTimeLine() {
    let timeline = document.getElementById("personalTimeLine");

    //clear the old records
    timeline.innerHTML = "";

    //sort records from newest to oldest
    let sortedEmtions = myEmotions.slice().sort(function (a, b) {
        return new Date(b.timestamp) - new Date(a.timestamp);
    })

    for (let emotion of sortedEmtions) {

        //create one record card
        let record = document.createElement("div");
        record.className = "timelineRecord " + emotion.feeling.toLowerCase();

        record.addEventListener("mouseenter", function () {
            hoveredEmotion = emotion;

            console.log("Hover feeling:", emotion.feeling);
            console.log("Flower index:", myEmotions.indexOf(emotion));
        })

        record.addEventListener("mouseleave", function () {
            hoveredEmotion = null;
        })

        //create the date
        let date = document.createElement("div");
        date.className = "recordDate";
        let localDate = new Date(emotion.timestamp);
        date.textContent =
            localDate.toLocaleDateString("en-CA") + " · " +
            localDate.toLocaleTimeString("en-GB", {
                hour: "2-digit",
                minute: "2-digit"
            });

        //create the feeling and intensity
        let feeling = document.createElement("div");
        feeling.className = "recordFeeling";

        let flowerIcon = document.createElement("img");
        flowerIcon.src = "/static/image/" + emotion.feeling + ".png";
        flowerIcon.className = "recordFlowerIcon";
        flowerIcon.alt = emotion.feeling;

        //create the feeling text
        let feelingText = document.createElement("span");
        feelingText.textContent = emotion.feeling + "  ·  " + emotion.intensity + "/10";

        //create the intensity bar
        let bar = document.createElement("div");
        bar.className = "intensityBar";

        let barFill = document.createElement("div");
        barFill.className = "intensityFill";
        barFill.style.width = (Number(emotion.intensity) * 10) + "%";

        bar.appendChild(barFill);

        //create the note
        let note = document.createElement("p");
        note.className = "recordNote";
        note.textContent = emotion.note || "No note";

        //add everything to the record card
        record.appendChild(date);
        record.appendChild(feeling);
        record.appendChild(bar);
        record.appendChild(note);
        feeling.appendChild(flowerIcon);
        feeling.appendChild(feelingText);

        timeline.appendChild(record);
    }
}

// //show emotion information when the mouse is over a flower
// function mouseMoved() {
//     let tooltip = document.getElementById("flowerTooltip");

//     //hide the tooltip first
//     tooltip.style.display = "none";

//     //check flower from the last one to the fist
//     for (let i = flowers.length - 1; i >= 0; i--) {

//         let f = flowers[i];

//         //skip background folowers without emotion data
//         if (!f.isEmotionFlower) {
//             continue;
//         }

//         //calculate the distance between mouse and flower
//         let distance = dist(mouseX, mouseY, f.x, f.y);

//         let flowerSize = f.growth * f.size;

//         if (f.stage === "pulsing") {
//             flowerSize = flowerSize * f.pulse;
//         }

//         //check if the mouse is over this flower
//         if (distance < 35 * flowerSize) {

//             //display the saved emotion information
//             tooltip.textContent =
//                 "Feeling:" + f.feeling +
//                 "\nIntensity:" + f.intensity +
//                 "\nNote:" + (f.note || "No note") +
//                 "\nData:" + new Date(f.timestamp).toLocaleString();

//             tooltip.style.display = "block";

//             // Show the tooltip next to the mouse
//             tooltip.style.left = (mouseX + 15) + "px";
//             tooltip.style.top = (mouseY + 15) + "px";

//             //position the tooltip near the mouse 
//             tooltip.style.left = Math.max(8, Math.min(mouseX + 15, width - tooltip.offsetWidth - 8) + "px");

//             tooltip.style.top = Math.max(8, Math.min(mouseY + 15, height - tooltip.offsetHeight - 8) + "px");

//             break;
//         }
//     }

// }




