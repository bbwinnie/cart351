# This flask application connect the website to a JSON file.
# It displays the home and garden pages, loads saved emotions 
# and saves new emotion records submitted by users.
from flask import Flask,render_template,url_for,request
from dotenv import load_dotenv
from flask_pymongo import PyMongo
import json
import random
import os

feelings = ["Happy","Sad","Anxious","Calm","Angry","Hopeful"]
notes = ["I had a wonderful day.","I felt a liitle lonely today.",
         "I am worried about my work.", "I enjoyed a peaceful afternoon.",
         "Something made me frustrated.","I am looking forward to tomorrow.",]
dates = ["2026-11-20T12:00:00Z","2026-11-25T12:00:00Z",
         "2026-12-01T12:00:00Z","2026-12-04T12:00:00Z"]
names =["Billy","Winnie","Lily","Alex","Sam"]

load_dotenv(override=True)

db_user = os.getenv("MONGODB_USERNAME")
db_pass = os.getenv("MONGODB_PASSWORD")
db_name = os.getenv("DATABASE_NAME")

uri = os.getenv("MONGODB_URI")
uri = uri + f"/{db_name}?retryWrites=true&w=majority"

app = Flask(__name__)

app.config["MONGO_URI"] = uri

mongo = PyMongo(
    app,
    username=db_user,
    password=db_pass,
    authSource="admin"
)

mongo.cx.admin.command("ping")
emotionCollection = mongo.db["emotionGardenFinal"]
print("MongoDB connected successfully!")

@app.route('/')
def index():
    return render_template("index.html")

@app.route('/garden')
def garden():

    #read saved emotions from JSON
    jsonFile = open("files/emotion.json","r")
    emotions =json.load(jsonFile)
    jsonFile.close()

    #send emotions to the garden page
    return render_template("garden.html",emotions = emotions)

@app.route('/mygarden')
def mygarden():

    #send emotions to the garden page
    return render_template("mygarden.html")

@app.route('/insertData')
def insertData():
    print("here")
    data =[]
    for i in range(300):
        a = random.randrange(0,6)
        b = random.randrange(0,4)
        c = random.randrange(1,11)
        d = random.randrange(0,5)
  
        singleEntry ={}

        singleEntry["name"] = names[d]
        singleEntry["feeling"]=feelings[a]
        singleEntry["intensity"] =c
        singleEntry["note"]=notes[a]
        singleEntry["timestamp"] = dates[b]
        singleEntry["isDemo"] = True

        data.append(singleEntry)

    try:
         # insert many works :)
        result = emotionCollection.insert_many(data)
        return {"inserted":"success","count":len(result.inserted_ids)}
    except Exception as e:
        print(e)
        return {"inserted": "failed"},500


#Get saved emotions from JSON
@app.route('/getEmotions')
def getEmotions():

   #read the existing emotions from JSON
   jsonFile = open("files/emotion.json","r")
   emotions = json.load(jsonFile)
   jsonFile.close()

   return{"emotions":emotions}

@app.route('/getMongoEmotions')
def getMongoEmotions():

    #get the feeling from the url
    feeling = request.args.get("feeling")
    
    #create a MongoBD query
    query ={}

    if feeling:
        query = {"feeling":feeling}

    emotions = list(emotionCollection.find(query,{"_id":0}))

    return {"emotions":emotions}

#calculate the average intensity of all records for a selected feeling
@app.route('/getWeatherIntensity')
def getWeatherIntensity():

    #get the selected feeling from the URL
    feeling = request.args.get("feeling")

    if feeling == "All":
        emotions = emotionCollection.find({})
    else:
    #find all records with the selected feeling
        emotions = emotionCollection.find({"feeling":feeling})

    total = 0
    count = 0

    #add up the intensity of each emotion
    for emotion in emotions:
        total += emotion["intensity"]
        count += 1

    #calculate the average intensity
    if count>0:
        average = total/count
    else:
        average =0 

    return{"averageIntensity": average}

@app.route('/getMyEmotions')
def getMyEmotions():
    #get the visitor name from the url
    name = request.args.get("name")

    emotions = list(emotionCollection.find({"name":name},{"_id":0}))

    return{"emotions":emotions}

#receive emotion data from JS using a post request.
#save the new emotion to the json file so it can be loaded later.
@app.route('/saveEmotion',methods=["post"])
def saveEmotion():
    #get data from the form
    feeling = request.form["feeling"]
    intensity = int(request.form["intensity"])
    note = request.form.get("note","")
    timestamp = request.form.get("timestamp","")
    name = request.form.get("name","").strip()

    if not name:
        return {"saved": False,"error":"Name is required"},400

    #create a new emotion record
    newEmotion = {
        "name":name,
        "feeling":feeling,
        "intensity":intensity,
        "note":note,
        "timestamp":timestamp   
    }

    #read the existing emtions from JSON
    jsonFile = open("files/emotion.json","r")
    emotions = json.load(jsonFile)
    jsonFile.close()

     #add the new emotion
    emotions.append(newEmotion)

    #save the updated emotions to JSON
    jsonFile = open("files/emotion.json","w")
    json.dump(emotions,jsonFile,indent=4)
    jsonFile.close()
    emotionCollection.insert_one(newEmotion)
    return {"saved":True}

@app.route("/deleteEmotion",methods =["POST"])
def deleteEmotion():

    data = request.get_json()

    name = str(data.get("name","")).strip()
    feeling = data.get("feeling")
    intensity =int(data["intensity"])
    note = data.get("note","")
    timestamp = data.get("timestamp")

    query = {
        "name":name,
        "feeling": feeling,
        "intensity":intensity,
        "note":note,
        "timestamp":timestamp
    }

    with open("files/emotion.json","r") as jsonFile:
        emotions = json.load(jsonFile)

    jsonDeleted = False

    for emotion in emotions:
        if (
            emotion.get("name") == name
            and emotion.get("feeling")== feeling
            and emotion.get("intensity") == intensity
            and emotion.get("note") == note
            and emotion.get("timestamp") == timestamp
        ):
            emotions.remove(emotion)
            jsonDeleted = True
            break

    result = emotionCollection.delete_one(query)

    if jsonDeleted:
        with open("files/emotion.json", "w") as jsonFile:
            json.dump(emotions, jsonFile, indent=4)

    if result.deleted_count == 0 and not jsonDeleted:
        return {"deleted": False}, 404

    return {"deleted": True}
app.run(debug=True)