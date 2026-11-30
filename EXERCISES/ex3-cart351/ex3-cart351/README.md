## The Waether Within
CART-351 - Exercise III : Patterns and MongoDB

For this project, I chose weather and the night sky as my main theme. I wanted to explore the relationship between daily activities and emotions by turning data into four different natural patterns:stars, aurora, the Milky Way, and rain.


**Query Three - Positive Mood Starfield**

*Query explanation*
This query uses $or to check whether after_mood belongs to one of the five positive moods: happy, neutral, calm, serene or well. If an entry matches any of these conditions, MongoDB includes it in the result. The results and the positive mood array are then sent to JavaScript.

*Visualization Intention*
I chose a starry sky because stars represent hope and positive feelings to me. Each data entry becomes a star. Different colors represent different moods, and the size of each star is based on after_mood_strength. A stronger emotion creates a bigger star.
I randomly placed the stars across the sky and gave them different animation durations and delays to create a natural twinkling effect.

*Screenshot*
![QueryThree](./screenshots/QueryThree.png)


**Query Four - Emotional Aurora**

*Query explanation* 
This query uses find() to select all 1000 entries from the collection. It then uses sort("event_name",1) to arrange the entries by their event names in ascending order. This allows entries with the same event name to appear next to each other.

*Visualization Intention*
I chose the aurora because many individual lights can come together to create a colorful pattern, just like different daily activities can create different emotional experiences.
Each data entry becomes a vertical line of light. The event name determines its color, the mood strength determines its height, and the event affect strength determines its opacity.
I used Math.sin() to create a wave pattern and a CSS gradient to soften the lights. I also added an animation that makes the lights move and stretch, creating a flowing aurora.

*Screenshot*
![QueryFour](./screenshots/QueryFour.png)


**Query Five - Emotional Milky Way**

*Query explanation*
This query uses $or to select entries where day is either Monday or Tuesday. It then uses sort("event_affect_strength",1) to arrange the results from the lowest to the highest event affect strength.

*Visualization Intention*
I wanted to use the Milky Way to represent the different levels of emotional impact caused by activities on Monday and Tuesday.
Blue stars represent Monday, and purple stars represent Turesday. The opacity of each star is based on its event affect strength.
Since the data is already sorted, the stars gradually become brighter from the lower-left side to the upper-right side. I also added random vertical offsets to create the shape of a galaxy and a simple animation to make it feel alive.

*Screenshot*
![QueryFive](./screenshots/QueryFive.png)


**Query Six - Emotional Rain**

*Query explanation* 
This query uses two $or conditions inside an $and condition. The first $or checks whether start_mood belongs to the negative mood category. The second $or checks whether after_mood belongs to the same category.
The $and operator makes sure that both conditions are satisfied. Finally, the results are sorted by weather using sort("weather",1).

*Visualization Intention*
I chose rain to represent negative emotions because rain is often associated with sadness and emotional pressure.
Each data entry becomes a raindrop. Different colors represent the eight weather conditions, and the length of each raindrop is based on its after mood strength.
I also used event affect strength to control the falling speed. The stronger the impact of an activity, the faster the raindrop falls. This allows the animation itself to become part of the data visualization.

*Screenshot*
![QuerySix](./screenshots/QuerySix.png)

