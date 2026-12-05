# This flask application connect the website to a JSON file.
# It displays the home and garden pages, loads saved emotions 
# and saves new emotion records submitted by users.
from flask import Flask,render_template,url_for,request
from dotenv import load_dotenv
from flask_pymongo import PyMongo
import json
import os

load_dotenv()  # Load variables from .env and .flaskenv
db_user = os.getenv('MONGODB_USERNAME')
db_pass = os.getenv('MONGODB_PASSWORD')
db_name = os.getenv('DATABASE_NAME')
print(db_user)

uri = os.getenv("MONGODB_URI")
uri = uri+f"/{db_name}?retryWrites=true&w=majority"
app = Flask(__name__)

app.config["MONGO_URI"] = uri

mongo = PyMongo(app)
emotionCollection = mongo.db["emotionGardenFinal"]
print (mongo.db)
print("Pinged your deployment. You successfully connected to MongoDB!")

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

    feeling = request.args.get("feeling")
    #create a MongoBD query
    query ={}

    if feeling:
        query = {"feeling":feeling}

    emotions = list(emotionCollection.find(query,{"_id":0}))
    return {"emotions":emotions}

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
    

app.run(debug=True)