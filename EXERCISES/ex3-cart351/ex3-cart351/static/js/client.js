/* PLEASE DO NOT CHANGE THIS FRAMEWORK ....
the get requests are all implemented and working ... 
so there is no need to alter ANY of the existing code: 
rather you just ADD your own ... */

window.onload = function () {
  document.querySelector("#queryChoice").selectedIndex = 0;
  //create once :)
  let description = document.querySelector("#Ex4_title");
  //array to hold the dataPoints
  let dataPoints = [];

  // /**** GeT THE DATA initially :: default view *******/
  // /*** no need to change this one  **/
  runQueryDefault("onload");

  /***** Get the data from drop down selection ****/
  let querySelectDropDown = document.querySelector("#queryChoice");

  querySelectDropDown.onchange = function () {
    console.log(this.value);
    let copyVal = this.value;
    console.log(copyVal);
    runQuery(copyVal);
  };

  /******************* RUN QUERY***************************  */
  async function runQuery(queryPath) {
    // // //build the url -end point
    const url = `/${queryPath}`;
    try {
      let res = await fetch(url);
      let resJSON = await res.json();
      console.log(resJSON);

      //reset the
      document.querySelector("#childOne").innerHTML = "";
      description.textContent = "";
      document.querySelector("#parent-wrapper").style.background =
        "rgba(51,102,255,.2)";

      switch (queryPath) {
        case "default": {
          displayAsDefault(resJSON);
          break;
        }
        case "one": {
          //sabine done
          displayInCirclularPattern(resJSON);
          break;
        }
        case "two": {
          //sabine done
          displayByGroups(resJSON, "weather", "eventName");
          break;
        }
        /***** TO DO FOR EXERCISE 4 *************************
         ** 1: Once you have implemented the mongodb query in server.py,
         ** you will receive it from the get request (THE FETCH HAS ALREADY BEEN IMPLEMENTED:: SEE ABOVE) 
         ** and will automatically will enter into the correct select case
         **  - based on the value that the user chose from the drop down list...)
         ** You need to design and call a custom display function FOR EACH query that you construct ...
         ** 4 queries - I want 4 UNIQUE display functions - you can use the ones I created
         ** as inspiration ONLY - DO NOT just copy and change colors ... experiment, explore, change ...
         ** you can create your own custom objects - but NO images, video or sound... (will get 0).
         ** bonus: if your visualizations(s) are interactive or animate.
         ****/
        case "three": {
          console.log("three")
          displayStarField(resJSON);
          break;
        }

        case "four": {
          console.log("four")
          displayAurora(resJSON);
          break;
        }

        case "five": {
          console.log("five")
          displayMilkyWay(resJSON);
          break;
        }
        case "six": {
          console.log("six")
          displayRain(resJSON);
          break;
        }
        default: {
          console.log("default case");
          break;
        }
      } //switch
    } catch (err) {
      console.log(err);
    }
  }
  //will make a get request for the data ...

  /******************* RUN DEFAULT QUERY***************************  */
  async function runQueryDefault(queryPath) {
    // // //build the url -end point
    const url = `/${queryPath}`;
    try {
      let res = await fetch(url);
      let resJSON = await res.json();
      console.log(resJSON);
      displayAsDefault(resJSON);
    } catch (err) {
      console.log(err);
    }
  }
  /*******************DISPLAY AS GROUP****************************/

  function displayByGroups(resultObj, propOne, propTwo) {
    dataPoints = [];
    let finalHeight = 0;
    //order by WEATHER and Have the event names as the color  ....

    //set background of parent ... for fun ..
    document.querySelector("#parent-wrapper").style.background =
      "rgba(51, 153, 102,1)";
    description.textContent = "BY WEATHER AND ALSO HAVE EVENT NAMES {COLOR}";
    description.style.color = "rgb(179, 230, 204)";

    let coloredEvents = {};
    let resultSet = resultObj.results;

    //reget
    let possibleEvents = resultObj.events;
    let possibleColors = [
      "rgb(198, 236, 217)",
      "rgb(179, 230, 204)",
      "rgb(159, 223, 190)",
      "rgb(140, 217, 177)",
      "rgb(121, 210, 164)",
      "rgb(102, 204, 151)",
      "rgb(83, 198, 138)",
      "rgb(64, 191, 125)",
      "rgb(255, 204, 179)",
      "rgb(255, 170, 128)",
      "rgb(255, 153, 102)",
      "rgb(255, 136, 77)",
      "rgb(255, 119, 51)",
      "rgb(255, 102, 26)",
      "rgb(255, 85, 0)",
      "rgb(230, 77, 0)",
      "rgb(204, 68, 0)",
    ];

    for (let i = 0; i < possibleColors.length; i++) {
      coloredEvents[possibleEvents[i]] = possibleColors[i];
    }

    let offsetX = 20;
    let offsetY = 150;
    // find the weather of the first one ...
    let currentGroup = resultSet[0][propOne];
    console.log(currentGroup);
    let xPos = offsetX;
    let yPos = offsetY;

    for (let i = 0; i < resultSet.length - 1; i++) {
      dataPoints.push(
        new myDataPoint(
          resultSet[i].dataId,
          resultSet[i].day,
          resultSet[i].weather,
          resultSet[i].start_mood,
          resultSet[i].after_mood,
          resultSet[i].after_mood_strength,
          resultSet[i].event_affect_strength,
          resultSet[i].event_name,
          //map to the EVENT ...
          coloredEvents[resultSet[i].event_name],
          //last parameter is where should this go...
          document.querySelector("#childOne"),
          //which css style///
          "point_two"
        )
      );

      /** check if we have changed group ***/
      if (resultSet[i][propOne] !== currentGroup) {
        //update
        currentGroup = resultSet[i][propOne];
        offsetX += 150;
        offsetY = 150;
        xPos = offsetX;
        yPos = offsetY;
      }
      // if not just keep on....
      else {
        if (i % 10 === 0 && i !== 0) {
          xPos = offsetX;
          yPos = yPos + 15;
        } else {
          xPos = xPos + 15;
        }
      } //end outer else

      dataPoints[i].update(xPos, yPos);
      finalHeight = yPos;
    } //for

    document.querySelector("#childOne").style.height = `${finalHeight + 20}px`;
  } //function

  /*****************DISPLAY IN CIRCUlAR PATTERN:: <ONE>******************************/
  function displayInCirclularPattern(resultOBj) {
    //reset
    dataPoints = [];
    let xPos = 0;
    let yPos = 0;
    //for circle drawing
    let angle = 0;
    let centerX = window.innerWidth / 2;
    let centerY = 350;

    let scalar = 300;
    let yHeight = Math.cos(angle) * scalar + centerY;

    let resultSet = resultOBj.results;
    let coloredMoods = {};

    let possibleMoods = resultOBj.moods;
    let possibleColors = [
      "rgba(0, 64, 255,.5)",
      "rgba(26, 83, 255,.5)",
      "rgba(51, 102, 255,.7)",
      "rgba(51, 102, 255,.4)",
      "rgba(77, 121,255,.6)",
      "rgba(102, 140, 255,.6)",
      "rgba(128, 159, 255,.4)",
      "rgba(153, 179, 255,.3)",
      "rgba(179, 198, 255,.6)",
      "rgba(204, 217, 255,.4)",
    ];

    for (let i = 0; i < possibleMoods.length; i++) {
      coloredMoods[possibleMoods[i]] = possibleColors[i];
    }

    //set background of parent ... for fun ..
    document.querySelector("#parent-wrapper").style.background =
      "rgba(0, 26, 102,1)";
    description.textContent = "BY AFTER MOOD";
    description.style.color = "rgba(0, 64, 255,.5)";

    for (let i = 0; i < resultSet.length - 1; i++) {
      dataPoints.push(
        new myDataPoint(
          resultSet[i].dataId,
          resultSet[i].day,
          resultSet[i].weather,
          resultSet[i].start_mood,
          resultSet[i].after_mood,
          resultSet[i].after_mood_strength,
          resultSet[i].event_affect_strength,
          resultSet[i].event_name,
          //map to the day ...
          coloredMoods[resultSet[i].after_mood],
          //last parameter is where should this go...
          document.querySelector("#childOne"),
          //which css style///
          "point_two"
        )
      );
      /*** circle drawing ***/
      xPos = Math.sin(angle) * scalar + centerX;
      yPos = Math.cos(angle) * scalar + centerY;
      angle += 0.13;

      if (angle > 2 * Math.PI) {
        angle = 0;
        scalar -= 20;
      }
      dataPoints[i].update(xPos, yPos);
    } //for

    document.querySelector("#childOne").style.height = `${yHeight}px`;
  } //function

  /*****************DISPLAY AS DEFAULT GRID :: AT ONLOAD ******************************/
  function displayAsDefault(resultOBj) {
    //reset
    dataPoints = [];
    let xPos = 0;
    let yPos = 0;
    const NUM_COLS = 50;
    const CELL_SIZE = 20;
    let coloredDays = {};
    let resultSet = resultOBj.results;
    possibleDays = resultOBj.days;
    /*
  1: get the array of days (the second entry in the resultOBj)
  2: for each possible day (7)  - create a key value pair -> day: color and put in the
  coloredDays object
  */
    console.log(possibleDays);
    let possibleColors = [
      "rgb(255, 102, 153)",
      "rgb(255, 77, 136)",
      "rgb(255, 51, 119)",
      "rgb(255, 26, 102)",
      "rgb(255, 0, 85)",
      "rgb(255, 0, 85)",
      "rgb(255, 0, 85)",
    ];

    for (let i = 0; i < possibleDays.length; i++) {
      coloredDays[possibleDays[i]] = possibleColors[i];
    }
    /* for through each result
    1: create a new MyDataPoint object and pass the properties from the db result entry to the object constructor
    2: set the color using the coloredDays object associated with the resultSet[i].day
    3:  put into the dataPoints array.
    **/
    //set background of parent ... for fun ..
    document.querySelector("#parent-wrapper").style.background =
      "rgba(255,0,0,.4)";
    description.textContent = "DEfAULT CASE";
    description.style.color = "rgb(255, 0, 85)";

    //last  element is the helper array...
    for (let i = 0; i < resultSet.length - 1; i++) {
      dataPoints.push(
        new myDataPoint(
          resultSet[i].dataId,
          resultSet[i].day,
          resultSet[i].weather,
          resultSet[i].start_mood,
          resultSet[i].after_mood,
          resultSet[i].after_mood_strength,
          resultSet[i].event_affect_strength,
          resultSet[i].evnet_name,
          //map to the day ...
          coloredDays[resultSet[i].day],
          //last parameter is where should this go...
          document.querySelector("#childOne"),
          //which css style///
          "point"
        )
      );

      /** this code is rather brittle - but does the job for now .. draw a grid of data points ..
//*** drawing a grid ****/
      if (i % NUM_COLS === 0) {
        //reset x and inc y (go to next row)
        xPos = 0;
        yPos += CELL_SIZE;
      } else {
        //just move along in the column
        xPos += CELL_SIZE;
      }
      //update the position of the data point...
      dataPoints[i].update(xPos, yPos);
    } //for
    document.querySelector("#childOne").style.height = `${yPos + CELL_SIZE}px`;
  } //function

  /*******************QUERY THREE***************************/

  function displayStarField(resultObj) {

    //reset the data points
    dataPoints = [];

    //get the data from mongoBD
    let resultSet = resultObj.results;

    /*******************map moods to colors***************************/

    //store moods and their color
    let coloredMoods = {};

    //get all possible positive moods
    let possibleMoods = resultObj.moods;

    //define a color for each positive mood
    let possibleColors = [
      "#FFDF96", // happy
      "#F4C5DB", // neutral
      "#A9DCEB", // calm
      "#C9B9FF", // serene
      "#FFFFFF"  // well
    ]

    //loop through all possible moods
    for (let i = 0; i < possibleMoods.length; i++) {

      //assign a color to each mood
      coloredMoods[possibleMoods[i]] = possibleColors[i];
    }

    /*******************set the background***************************/

    //set the background
    document.querySelector("#parent-wrapper").style.background = "#101a35";

    //set the description
    description.textContent = "POSITIVE MOOD STARFIELD";
    description.style.color = "white";

    //set the height
    document.querySelector("#childOne").style.height = "600px";

    /*******************create the stars***************************/

    for (let i = 0; i < resultSet.length; i++) {
      dataPoints.push(
        new myDataPoint(
          resultSet[i].dataId,
          resultSet[i].day,
          resultSet[i].weather,
          resultSet[i].start_mood,
          resultSet[i].after_mood,
          resultSet[i].after_mood_strength,
          resultSet[i].event_affect_strength,
          resultSet[i].event_name,
          //map to the aftermood ...
          coloredMoods[resultSet[i].after_mood],
          //last parameter is where should this go...
          document.querySelector("#childOne"),
          //which css style///
          "star"
        )
      );

      //random location
      let xPos = Math.random() * (window.innerWidth - 100);
      let yPos = Math.random() * 570;

      dataPoints[i].update(xPos, yPos);

      //set the star size as after mood strength
      let starSize = resultSet[i].after_mood_strength * 2

      dataPoints[i].container.style.width = starSize + "px";
      dataPoints[i].container.style.height = starSize + "px";
      /*******************animation and interaction***************************/

      //generate a random animation duration
      let duration = Math.random() * 3 + 2;

      let delay = Math.random() * 4;

      //set different twinkling speeds
      dataPoints[i].container.style.animationDuration = duration + "s";
      dataPoints[i].container.style.animationDelay = delay + "s";
    }
  }
  /*******************QUERY FOUR***************************/

  function displayAurora(resultObj) {

    // reset the data points
    dataPoints = [];

    //get the data from mongoBD
    let resultSet = resultObj.results;

    /*******************set the background***************************/

    //set the background
    document.querySelector("#parent-wrapper").style.background = "#080e23";

    //set the description
    description.textContent = "EMOTIONAL AURORA";
    description.style.color = "white";

    //set the height
    document.querySelector("#childOne").style.height = "600px";

    /*******************map events to color***************************/

    //store event and their colors
    let coloredEvents = {};
    //get all possible event names
    let possibleEvents = resultObj.events;

    //check all event names
    console.log(possibleEvents)

    //define a color for each positive mood
    let possibleColors = [
      "#53E3B4",
      "#65D7D1",
      "#75B6ED",
      "#AA83E7",
      "#829DE8",
      "#E99ACB",
      "#F0B5DE",
      "#8BE4CA",
      "#E99ACB",
      "#98E5A9",
      "#BCE89B",
      "#9DE5E6",
      "#777BD9",
      "#F6D89D",
      "#C9A7F2",
      "#719CEB",
      "#D889E8"
    ]

    //loop through all possible events
    for (let i = 0; i < possibleEvents.length; i++) {

      //assign a color to each mood
      coloredEvents[possibleEvents[i]] = possibleColors[i];
    }

    /*******************create the aurora***************************/

    //get the width of the visualization
    let skyWidth = window.innerWidth - 100;

    //calculate the space between each light
    let spacing = skyWidth / resultSet.length;

    //loop through all the query results
    for (let i = 0; i < resultSet.length; i++) {
      dataPoints.push(
        new myDataPoint(
          resultSet[i].dataId,
          resultSet[i].day,
          resultSet[i].weather,
          resultSet[i].start_mood,
          resultSet[i].after_mood,
          resultSet[i].after_mood_strength,
          resultSet[i].event_affect_strength,
          resultSet[i].event_name,
          //map to the aftermood ...
          coloredEvents[resultSet[i].event_name],
          //last parameter is where should this go...
          document.querySelector("#childOne"),
          //which css style///
          "aurora"
        )
      );


      //place the lights next to each other
      let xPos = i * spacing;
      let yPos = 200 + Math.sin(i * 0.01) * 80;

      dataPoints[i].update(xPos, yPos);

      //set the height based on mood strength
      let lightHeight = resultSet[i].after_mood_strength * 20;

      dataPoints[i].container.style.height = lightHeight + "px";

      //set the opacity base on event affect strength
      let brightness = resultSet[i].event_affect_strength / 10;

      dataPoints[i].container.style.opacity = brightness;

      //create a gradient for each light
      dataPoints[i].container.style.background = "linear-gradient(transparent," + coloredEvents[resultSet[i].event_name] + ",transparent)";


      /*******************aurora animation***************************/
      //generate a random animation duration
      let duration = 4;

      let delay = i * 0.008;

      //set different moving speeds and times
      dataPoints[i].container.style.animationDuration = duration + "s";
      dataPoints[i].container.style.animationDelay = delay + "s";

    }
  }

  /*******************QUERY FIVE***************************/
  function displayMilkyWay(resultObj) {
    // reset the data points
    dataPoints = [];

    //get the data from mongoBD
    let resultSet = resultObj.results;

    /*******************set the background***************************/

    //set the background
    document.querySelector("#parent-wrapper").style.background = "#090e24";

    //set the description
    description.textContent = "EMOTIONAL MILKY WAY";
    description.style.color = "white";

    //set the height
    document.querySelector("#childOne").style.height = "600px";

    /*******************map days to colors***************************/

    //store days and their colors
    let coloredDays = {};

    //assign a color to each day
    coloredDays["Monday"] = '#9fcbff';
    coloredDays["Tuesday"] = '#E1b6f6';

    /*******************create the milky way***************************/

    //get the width of the visualization
    let skyWidth = window.innerWidth - 100;

    //calculate the space between each star
    let spacing = skyWidth / resultSet.length;

    //loop through all the query results
    for (let i = 0; i < resultSet.length; i++) {
      //create a star for each data point
      dataPoints.push(
        new myDataPoint(
          resultSet[i].dataId,
          resultSet[i].day,
          resultSet[i].weather,
          resultSet[i].start_mood,
          resultSet[i].after_mood,
          resultSet[i].after_mood_strength,
          resultSet[i].event_affect_strength,
          resultSet[i].event_name,
          //map to the aftermood ...
          coloredDays[resultSet[i].day],
          //last parameter is where should this go...
          document.querySelector("#childOne"),
          //which css style///
          "galaxy"
        )
      );


      // place the stars from left to right
      let xPos = i * spacing;

      //create a diagonal line
      let yPos = 450 - (i / resultSet.length) * 300;

      //generate a random offset
      let randomY = Math.random() * 160 - 80;

      //add the offset to the y position
      yPos = yPos + randomY;

      //update the position of each star
      dataPoints[i].update(xPos, yPos);

      /*******************set the appearance***************************/

      //set the brightness based on event affect strength
      let brightness = resultSet[i].event_affect_strength / 10;

      dataPoints[i].container.style.opacity = brightness;

      //generate a random star size
      let starSize = Math.random() * 5 + 2;

      //set the width and height
      dataPoints[i].container.style.width = starSize + "px";
      dataPoints[i].container.style.height = starSize + "px";

      /*******************milky way animation***************************/

      //set the animation duration
      let duration = 4;

      //create a continuous floating movement
      let delay = i * 0.02;

      //apply the animation
      dataPoints[i].container.style.animationDuration = duration + "s";
      dataPoints[i].container.style.animationDelay = -delay + "s";
    }
  }

  /*******************QUERY SIX***************************/
  function displayRain(resultObj) {
    // reset the data points
    dataPoints = [];

    //get the data from mongoBD
    let resultSet = resultObj.results;

    /*******************set the background***************************/

    //set the background
    document.querySelector("#parent-wrapper").style.background = "#192638";

    //set the description
    description.textContent = "EMOTIONAL RAIN";
    description.style.color = "white";

    //set the height
    document.querySelector("#childOne").style.height = "600px";

    /*******************map days to colors***************************/

    //store days and their colors
    let coloredWeather = {};

    //get all possible weather types
    let possibleWeather = resultObj.weather;

    //define a color for each wather types
    let possibleColors = [
      "#7773B8", // stormy
      "#629EDB", // raining
      "#F5D58B", // sunny
      "#A1B5C8", // cloudy
      "#9EDCE9", // clear
      "#FFFFFF", // snowing
      "#858B9C", // grey
      "#C6BEDB"  // fog
    ]

    //loop through all possible weather types
    for (let i = 0; i < possibleWeather.length; i++) {

      //assign a color to each waether
      coloredWeather[possibleWeather[i]] = possibleColors[i];
    }

    /*******************create the rain***************************/

    //get the width of the visualization
    let skyWidth = window.innerWidth - 100;

    //calculate the space between each star
    let spacing = skyWidth / resultSet.length;

    //loop through all the query results
    for (let i = 0; i < resultSet.length; i++) {
      //create a raindrop for each data point
      dataPoints.push(
        new myDataPoint(
          resultSet[i].dataId,
          resultSet[i].day,
          resultSet[i].weather,
          resultSet[i].start_mood,
          resultSet[i].after_mood,
          resultSet[i].after_mood_strength,
          resultSet[i].event_affect_strength,
          resultSet[i].event_name,
          //map to the weather to its color...
          coloredWeather[resultSet[i].weather],
          //last parameter is where should this go...
          document.querySelector("#childOne"),
          //which css style///
          "rain"
        )
      );

      // place the stars from left to right
      let xPos = i * spacing;

      //create a diagonal line
      let yPos = Math.random() * 550;

      //update the position of each rain
      dataPoints[i].update(xPos, yPos);

      /******************set the appearance**********************/

      let rainHeight = resultSet[i].after_mood_strength * 5;

      dataPoints[i].container.style.height = rainHeight + "px";

      /******************rain animation**********************/

      //set the falling speed based on event affect strength
      let duration = 5 - resultSet[i].event_affect_strength * 0.4;

      //create a random animation delay
      let delay = Math.random() * 5;

      //apply the animation
      dataPoints[i].container.style.animationDuration = duration + "s";
      dataPoints[i].container.style.animationDelay = -delay + "s";
    }
  }
}