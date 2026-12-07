"use strict";

/**
 * My Garden
 * Display the current visitor's emotion history
 * as a growing pixel plant.
 */


let grassImg;
let flowerImages = [];
let myEmotions = [];

//get the slider, the number display from HTML , form toggle button, feelingform , record button, panel form and records panel
const feelingStrength = document.getElementById("feelingStrength");
const strengthValue = document.getElementById("strengthValue");
const toggleForm = document.getElementById("toggleForm");
const feelingPanel = document.getElementById("feelingPanel");
const plantFeeling = document.getElementById("plantFeeling");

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

}

/**
 * Draw
 * Draw the garden and flower
 */
function draw() {

    background('#f6f3e9');

    drawGrass();

    loadMyEmotion();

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
    fetch("/getMyEmotions?name=" + encodeURIComponent(userName.trim()))
        .then(response => response.json())
        .then(data => {

            //store the emotion records
            myEmotions = data.emotions;

            console.log("My emotions:", myEmotions);
        })
}

/**
 * draw the main stem and branches of the personal plant
 */
function drawPlant() {

    //set the position of the plant
    let centerX = width / 2;
    let bottomY = height - 30;
    let topY = height * 0.2;

    //set the number of branches
    let branchCount = 8;

    //calculate the space between branches
    let branchGap = (bottomY - topY) / (branchCount + 1);

    //set the stem color
    stroke("#557A4C");
    strokeCap(SQUARE);
    noFill();

    //draw the branches
    strokeWeight(5);

    for (let i = 0; i < branchCount; i++) {
        //calculate the branch position
        let y = bottomY - (i + 1) * branchGap;
        //alternate between left and right
        let direction;

        if (i % 2 === 0) {
            direction = -1;
        } else {
            direction = 1;
        }

        //calculate the branch endpoint
        let tipX = centerX + direction * Math.min(width * 0.2, 110);
        let tipY = y - 25;

        //draw one branch
        line(centerX, y, tipX, tipY);

    }

    strokeWeight(8);
    line(centerX, bottomY, centerX, topY);
    noStroke();
}

