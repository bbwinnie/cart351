from flask import Flask,render_template,request,redirect, url_for,session 
from flask_pymongo import PyMongo
from dotenv import load_dotenv

#import datetime
from datetime import datetime

import os

#日期是什么格式。
format_string = "%Y-%m-%d"

load_dotenv()  # Load variables from .env and .flaskenv
db_user = os.getenv('MONGODB_USERNAME')
db_pass = os.getenv('MONGODB_PASSWORD')
db_name = os.getenv('DATABASE_NAME')
print(db_user)

uri = os.getenv("MONGODB_URI")
uri = uri+f"/{db_name}?retryWrites=true&w=majority"
app = Flask(__name__)

UPLOAD_FOLDER = 'static/uploads'
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024 # 16 MB limit

app.secret_key = 'BAD_SECRET_KEY'
# set a config var
app.config["MONGO_URI"] = uri
mongo = PyMongo(app)

# try:
#     # get details of the client
#     print(mongo.cx)

#     # get db
#     print(mongo.db)

#     # get collection
#     print(mongo.db.plantRepo)

#     result = mongo.db.plantRepo.insert_one({"testKeyMon":"testValueMon"})
#     print(result)

#     print("You successfully connected to MongoDB!")

# except Exception as e:
#     print(e)


@app.route('/')
def index():
    return render_template("index.html")

@app.route('/insertTestPage')
def insertTest():
    session.pop('ids', default=None)
    return render_template("testInsert.html")

# a route
@app.route('/insertMany')
def insertMany():
    data =  data = [
{'owner_name': 'Sarah',
'plant_name' : 'Snake Plant',
'birthDate':datetime.strptime("2002-06-12", format_string),
'geoLoc': 'Montreal',
'descript': 'Description for the plant',
'imagePath': 'images/one.png'
},
{
'owner_name': 'Sarah',
'plant_name' :'Cactus',
'birthDate' :datetime.strptime("2005-06-13", format_string),
'geoLoc':'Toronto',
'descript':'Description for the plant',
'imagePath': 'images/seven.png'
},
 
 {
'owner_name': 'Sarah',
'plant_name' : 'Agapanthus',
'birthDate': datetime.strptime("2003-03-19", format_string),
'geoLoc': 'Halifax',
'descript': 'Description for the plant',
'imagePath': 'images/seventeen.png'
},
 {
'owner_name': 'Stephen',
'plant_name' : 'Baby Rubber Plant',
'birthDate ': datetime.strptime("1997-07-18", format_string),
'geoLoc': 'Edinborough',
'descript':'Description for the plant',
'imagePath': 'images/ten.png'
},
 
{
'owner_name': 'Stephen',
'plant_name' : 'Dahlia',
'birthDate' :datetime.strptime("2000-05-06", format_string),
'geoLoc':'London',
'descript':'Description for the plant',
'imagePath': 'images/thirteen.png'
},
 
{
'owner_name' : 'Harold',
'plant_name' : 'Daphne',
'birthDate': datetime.strptime("2012-10-21", format_string),
'geoLoc':'New York',
'descript':'Description for the plant',
'imagePath': 'images/three.png'
},
{
'owner_name' : 'Martha',
'plant_name' : 'Daylily',
'birthDate' :datetime.strptime("2017-08-21", format_string),
'geoLoc':'Paris',
'descript':'Description for the plant',
'imagePath': 'images/nine.png'
}
]

    try:
        # insert many works :) 一次性存入数据库
        result = mongo.db.plantRepo.insert_many(data)
        #保存插入的数据
        session['ids'] = result.inserted_ids
        #跳转到另一个网页
        return redirect(url_for('testIds'))
    except Exception as e:
        print(e)


@app.route('/testIds')
def testIds():
    print(session['ids'])
    return render_template("testIds.html")

@app.route('/viewResults')
def viewResults():

    # mongo-访问 MongoDB /db-进入 CART351 数据库/plantRepo-找到植物 Collection/find_one()-查找一条数据/{}-不设置任何筛选条件/result-保存查询到的数据
    #find_one() 可以根据条件寻找数据 find_one({}) 不设置 find_one({"owner_name": "Sarah"}) 返回匹配的数据
    # result = mongo.db.plantRepo.find_one({})
    # result = mongo.db.plantRepo.find()

    #大于5的 $gt	Greater Than	大于
    # $gte	Greater Than or Equal	大于等于
    # $lt	Less Than	小于
    # $lte	Less Than or Equal	小于等于
    # $eq	Equal	等于
    # $ne	Not Equal	不等于
    # result = mongo.db.plantRepo.find({'points':{'$gt':5}})

    #将 2003-01-12 转换成日期对象。
    # startTime = datetime.strptime("2003-01-12", format_string)
    # #找到所有出生日期晚于这个日期的植物。
    # result= mongo.db.plantRepo.find({'birthDate':{'$gt':startTime}})
    # print(result)

    #$and（并且）
    #     条件                          	含义
    # {'birthDate':{'$gt':startTime}}	出生日期晚于开始日期
    # {'birthDate':{'$lt':endTime}}	    出生日期早于结束日期
    # $and	                            两个条件必须同时满足
    # endTime = datetime.strptime("2010-01-12", format_string)
    # result = mongo.db.plantRepo.find(
    # {'$and':[{'birthDate':{'$gt':startTime}},{'birthDate':{'$lt':endTime}} ]})

    #$or 或者
    # result = mongo.db.plantRepo.find(
    # {'$or':[{'owner_name':'Sarah'},{'owner_name':'Martha'} ]})

    #SORT  排序 (我们按创建日期排序，大小大小......如果我们把它改成-1，那就是相反的方向。)
    # result = mongo.db.plantRepo.find(
    # {'$or':[{'owner_name':'Sarah'},{'owner_name':'Martha'}]}).sort("birthDate",1)

    #LIMIT  极限
    # result = mongo.db.plantRepo.find(
    #     {'$or':[{'owner_name':'Sarah'},{'owner_name':'Martha'}]}).sort("birthDate",-1).limit(2)
    
    # SELECTING FIELDS选择字段: projection option
    #We specify a (0) if we do want to include a field that wouly by default be included (the id), and a 1 for those we want included
    #如果我们确实想包含默认会包含的字段（id），则指定 （0），并指定 1 表示我们希望包含的字段
    #All the ones we DO NOT want included: we will not list in the options所有我们绝对不希望被包含的项目： 我们不会在选项中列出 。
    # options = {'_id':0,'owner_name':1,'plant_name':1,'imagePath':1}
    # result =  mongo.db.plantRepo.find({},options)
    #MongoDB 中的7棵植物 ->find() + $or找到 Sarah 或 Martha 的植物 剩下4棵 ->sort("birthDate",-1)
    #按照出生日期从新到旧排序->limit(3)只返回前3棵植物 -> options结果只包含指定的三个属性
    # result = mongo.db.plantRepo.find(
    # {'$or':[{'owner_name':'Sarah'},{'owner_name':'Martha'}]},options).sort("birthDate",-1).limit(3)
    
    #send the result and pass to the html template
    # return render_template("viewResults.html")
    #Python 中的数据交给 HTML 右边是mangoBD取出来的数据 左边是HTML 中使用的变量名称
    #return render_template("viewResults.html",result=result)
#---------------------------------------------------------------------------------------------------#
    #count_documents({})统计所有 Documents 的数量/print(resultCount)在 Terminal 中显示数量
    # /result ={}将原来展示植物的结果设置为空/resultCount=resultCount将统计结果传递给 HTML
    # resultCount = mongo.db.plantRepo.count_documents({})

    #只统计 Sarah 的植物。
    #resultCount = mongo.db.plantRepo.count_documents({'owner_name':'Sarah'})

    #统计 Sarah 或 Martha 的植物。
    resultCount = mongo.db.plantRepo.count_documents({"$or":[{'owner_name':'Sarah'},{'owner_name':'Martha'}]})
    print(resultCount)
    result ={}
    #CHANGE THIS LINE
    return render_template("viewResults.html", result = result, resultCount=resultCount)


#修改内容
@app.route('/updateOne')
def updateOne():
    try:
        updatedRepoItem= mongo.db.plantRepo.find_one_and_update(
            {'plant_name' :'Agapanthus'},
            # $set 是 MongoDB 中用于设置字段值的 Operator（操作符）就是把某个属性的旧值替换成新的值
            # 而 $inc 是在原有数值的基础上增加或减少。
            {'$set':{'descript':'a more precise description'}}
            )
        return redirect(url_for("insertTest"))
    except Exception as e:
        print(e)

@app.route('/updatePoints')
def updatePoints():
    try:
        updatedRepoItem= mongo.db.plantRepo.find_one_and_update(
            {'user' :'maria'},

            #要注意这个里的2不能是“2”
            {'$inc':{'points':2}}
            )
        return redirect(url_for("insertTest"))
    except Exception as e:
        print(e)

# find_one_and_update 只更新第一个
@app.route('/updateOneRepeat')
def updateOneRepeat():
     try:
        updatedRepoItem= mongo.db.plantRepo.find_one_and_update(
            {'owner_name' :'Sarah'},
            {'$set':{'descript':'a more precise description for all sarahs','title':'test123'}}
            )
        return redirect(url_for("insertTest"))
     except Exception as e:

        print(e)

# all documents with "Sarah" as the user will be updated   
@app.route('/updateMany')
def updateMany():
     try:
        updatedRepoItem= mongo.db.plantRepo.update_many(
            {'owner_name' :'Sarah'},
            {'$set':{'descript':'a more precise description for all sarahs','title':'testALL'}}
            )
        return redirect(url_for("insertTest"))
     except Exception as e:
        print(e)

@app.route('/insertDynamic')
def insertDynamic():
  return render_template("insertPlantMongo.html")

#网页保存图片和内容直接进入mango
@app.route("/postPlantFormFetch",methods = ['POST'])
def postPlantFormFetch():
     #key is the same as in the form :)
    uploadedfile = request.files['the_file']
    #save file to uploads folder
    filePath = os.path.join(app.config['UPLOAD_FOLDER'], uploadedfile.filename)
    #图片保存到我们的项目文件夹中。
    app.logger.info(filePath)
    uploadedfile.save(filePath)
    app.logger.info(uploadedfile.filename)
    #return the file name返回图片路径 将图片地址返回给 JavaScript，JavaScript 就可以在网页上显示这张图片。
    # return({"imagePath":filePath})

    dataToMongo = {
    'owner_name': request.form['o_name'],
    'plant_name' : request.form['p_name'],
    'birthDate': datetime.strptime(request.form['a_date'], format_string),
    'geoLoc': request.form['plant-home'],
    'descript': request.form['a_descript'],
    'imagePath': f"uploads/{uploadedfile.filename}"
    }
    try:
        res = mongo.db.plantRepo.insert_one(dataToMongo)
        #return the file name
        return({"imagePath":filePath})

    except Exception as e:
         print(e)

@app.route('/viewAndSearchMongo')
def viewAndSearchMongo():
    return render_template("viewAndSearchMongo.html")

# @app.route('/passToFlask')
# def passToFlask():
#     print(request.args)
##将查询结果返回给 JavaScript 返还success
#     return ({"test-response": "success"})

@app.route('/passToFlask')
def passToFlask():

    #获取用户输入的内容
    searchField = request.args['a_search']
    try:
        #查询 MongoDB
        results = mongo.db.plantRepo.find({"owner_name": searchField})
        #return the file name
        #return ({"test-response": "success"})
        #将查询结果返回给 JavaScript
        return ({"test-response": results})
    except Exception as e:
        print(e)

app.run(debug = True)

