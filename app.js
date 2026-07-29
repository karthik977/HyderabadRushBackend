const express = require('express')
const cors = require('cors')
const app = express() 
const {open} = require('sqlite') 
const sqlite3 = require('sqlite3')
app.use(express.json())
app.use(cors())
const path = require('path') 
const bcrypt = require('bcrypt')
const jwt = require("jsonwebtoken")

const dbPath =  path.join(__dirname,"food.db")
let db = null;

const initializeDBAndServer = async () =>{
   try{
       db = await open({
          filename:dbPath,
          driver:sqlite3.Database
       })

       await db.run(`CREATE TABLE IF NOT EXISTS foods (id INTEGER PRIMARY KEY ,dish_name VARCHAR(250),dish_description TEXT,dish_url TEXT,rating VARCHAR(50));`)
       await db.run(`CREATE TABLE IF NOT EXISTS restaurant (id INTEGER PRIMARY KEY ,place_name VARCHAR(250),place_description TEXT,place_url TEXT,restaurant_rating VARCHAR(50));`)
       await db.run(`CREATE TABLE IF NOT EXISTS popularfood (id INTEGER PRIMARY KEY ,foodsnack VARCHAR(250),foodsnack_url TEXT);`)
       await db.run(`CREATE TABLE IF NOT EXISTS user (id TEXT PRIMARY KEY ,username VARCHAR(300),password TEXT,latitude REAL,longitude REAL,address TEXT,location_updated_at TEXT);`)
       await db.run(`CREATE TABLE IF NOT EXISTS fooditem (id INTEGER PRIMARY KEY ,fooditemimage1 TEXT,fooditemimage2 TEXT,fooditemimage3 TEXT,fooditemimage4 TEXT,title VARCHAR(300),description VARCHAR(400),price INTEGER,cr TEXT);`)
       await db.run(`CREATE TABLE IF NOT EXISTS dineout (id INTEGER PRIMARY KEY ,fooditemimage1 TEXT,fooditemimage2 TEXT,fooditemimage3 TEXT,fooditemimage4 TEXT,title VARCHAR(300),description VARCHAR(400),price INTEGER,cr TEXT);`)
       await db.run(`CREATE TABLE IF NOT EXISTS similaritems (id INTEGER PRIMARY KEY,foodimage TEXT,title VARCHAR(300), description TEXT,price VARCHAR(200),discountedprice VARCHAR(200));`)

       app.listen(5000,()=>console.log(`Server is Started And Running At Port ${5000}`))

   }catch(e){
      console.log(`Error Occurred as ${e}`)
   }
}

initializeDBAndServer()

const authenticateToken = (request,response,next)=>{
    let jwtToken;
    const authHeader = request.headers["authorization"]
    if (authHeader !== undefined){
        jwtToken = authHeader.split(" ")[1]
    }
    if(jwtToken === undefined){
           response.status(401)
           response.send("Invalid JWT Token")
    }else{
        jwt.verify(jwtToken,"SECRET",(error,payload)=>{
            if(error){
                response.status(401)
                response.send("Invalid JWT Token")
            }else{
                request.username = payload.username;
                next();
            }
        })
    }
}

app.post("/signup", async (request,response)=>{
    const {username,password} = request.body 
    const hashedPassword = await bcrypt.hash(password,10)
    const getSignedUser = `SELECT * FROM user WHERE username='${username}';`
    const getSignedUserr = await db.get(getSignedUser)
    if (getSignedUserr !== undefined){
       response.send("user already exists")
    }else{
    const insertUser = `INSERT INTO user (username,password) VALUES ('${username}','${hashedPassword}');` 

    await db.run(insertUser) 
    response.send({success: "user successfully created"})
    }
})

app.post('/food-item',async (request,response)=>{
    const {fooditemimage1,fooditemimage2,fooditemimage3,fooditemimage4,title,description,price,cr} = request.body 
    const insertQry = `INSERT INTO fooditem (fooditemimage1,fooditemimage2,fooditemimage3,fooditemimage4,title,description,price,cr) VALUES ('${fooditemimage1}','${fooditemimage2}','${fooditemimage3}','${fooditemimage4}','${title}','${description}',${price},'${cr}')`
    await db.run(insertQry)
    response.send("fooditem inserted successfull!!! order and eat it")
})

app.post("/dine-out",async (request,response)=>{
    const {fooditemimage1,fooditemimage2,fooditemimage3,fooditemimage4,title,description,price,cr} = request.body
    const insertq = `INSERT INTO dineout (fooditemimage1,fooditemimage2,fooditemimage3,fooditemimage4,title,description,price,cr) VALUES ('${fooditemimage1}','${fooditemimage2}','${fooditemimage3}','${fooditemimage4}','${title}','${description}',${price},'${cr}');`
    await db.run(insertq)
    response.send("dineout inserted successfully go and eat")
})

app.post("/food/",async (request,response)=>{
    const {dish_name,dish_description,dish_url,rating} = request.body

    const insertFoodQuery = `INSERT INTO foods (dish_name,dish_decription,dish_url,rating) VALUES ('${dish_name}','${dish_description}','${dish_url}','${rating}');`
    await db.run(insertFoodQuery);
    response.send("rows inserted successfully")
})

app.post("/restaurant/",async (request,response)=>{
    const {place_name,place_description,place_url,restaurant_rating} = request.body 

    const insertRestaurantQuery = `INSERT INTO restaurant (place_name,place_description,place_url,restaurant_rating) VALUES ('${place_name}','${place_description}','${place_url}','${restaurant_rating}');`
    await db.run(insertRestaurantQuery)
    response.status(201)
    response.send("restaurant rows created successfully")
})

app.post("/foodsnack/",async (request,response)=>{
    const {foodsnack,foodsnack_url} = request.body

    const foodSnackInsertQry = `INSERT INTO popularfood (foodsnack,foodsnack_url) VALUES ('${foodsnack}','${foodsnack_url}');`
    await db.run(foodSnackInsertQry);
    response.send("foodsnack inserted successfully")
})

app.post('/similaritems',async (request,response) =>{
    const {foodimage,title,description,price,discountedprice} = request.body 
    const similaritemQuery = `INSERT INTO similaritems (foodimage,title,description,price,discountedprice) VALUES ('${foodimage}','${title}','${description}','${price}','${discountedprice}');`
    await db.run(similaritemQuery) 
    response.send('similaritem inserted successfully')
})

//location
app.post("/update-location", authenticateToken, async (request, response) => {
    const {latitude, longitude, address } = request.body
    const { username } = request

    if (latitude === undefined || longitude === undefined) {
        response.status(400)
        return response.send("latitude and longitude are required")
    }

    const updateQuery = `UPDATE user SET latitude = ?, longitude = ?, address = ?, location_updated_at = ? WHERE username = ?;`
    await db.run(updateQuery, [latitude, longitude, address || null, new Date().toISOString(), username])

    response.status(200)
    response.send("location updated successfully")
})


app.get("/location", authenticateToken, async (request, response) => {
    const { username } = request
    const getLocation = `SELECT latitude, longitude, address, location_updated_at FROM user WHERE username = ?;`
    const location = await db.get(getLocation, [username])

    if (!location || location.latitude === null) {
        response.status(404)
        return response.send("no location set yet")
    }

    response.status(200)
    response.send(location)
})

app.get("/food",authenticateToken,async (request,response)=>{
    const { sortBy = "id", order = "ASC" } = request.query
    const allowedColumns = ["id", "dish_name", "rating"]
    const allowedOrders = ["ASC", "DESC"]

    const validColumn = allowedColumns.includes(sortBy) ? sortBy : "id"
    const validOrder = allowedOrders.includes(order.toUpperCase()) ? order.toUpperCase() : "ASC"

    const selectQuery = `SELECT * FROM foods ORDER BY ${validColumn} ${validOrder};`
    const resp = await db.all(selectQuery) 
    response.send(resp)
})

app.get("/restaurant", authenticateToken, async (request, response) => {
    const { sortBy = "id", order = "ASC" } = request.query 
    const allowedColumns = ["id", "place_name", "restaurant_rating"]
    const allowedOrders = ["ASC", "DESC"]

    const validColumn = allowedColumns.includes(sortBy) ? sortBy : "id"
    const validOrder = allowedOrders.includes(order.toUpperCase()) ? order.toUpperCase() : "ASC"

    const selectQry = `SELECT * FROM restaurant ORDER BY ${validColumn} ${validOrder};`
    const resp = await db.all(selectQry)
    response.send(resp)
})

app.get("/foodsnack",authenticateToken,async (request,response)=>{
    const selectQry = 'SELECT * FROM popularfood;'
    const resp = await db.all(selectQry);
    response.send(resp)
})


app.get("/fooditem", authenticateToken, async (request, response) => {
    const { sortBy = "id", order = "ASC" } = request.query 
    const allowedColumns = ["id", "title", "price"]
    const allowedOrders = ["ASC", "DESC"]

    const validColumn = allowedColumns.includes(sortBy) ? sortBy : "id"
    const validOrder = allowedOrders.includes(order.toUpperCase()) ? order.toUpperCase() : "ASC"

    const selectQuery = `SELECT * FROM fooditem ORDER BY ${validColumn} ${validOrder};`
    const resp = await db.all(selectQuery) 
    response.send(resp)
})

app.get('/fooditem/:id',authenticateToken,async (request,response)=>{
     const {id} = request.params
     const getFood = `SELECT * FROM fooditem WHERE id=${id};`
     const getfooditem = await db.get(getFood) 
     response.status(200)
     response.send(getfooditem)
})


app.get('/dineout', authenticateToken, async (request, response) => {
    const { sortBy = "id", order = "ASC" } = request.query
    const allowedColumns = ["id", "title", "price"]
    const allowedOrders = ["ASC", "DESC"]

    const validColumn = allowedColumns.includes(sortBy) ? sortBy : "id"
    const validOrder = allowedOrders.includes(order.toUpperCase()) ? order.toUpperCase() : "ASC"

    const getDineOutItems = `SELECT * FROM dineout ORDER BY ${validColumn} ${validOrder};`
    const resp = await db.all(getDineOutItems)
    response.send(resp)
})

app.get('/dineout/:id',authenticateToken,async (request,response)=>{
    const {id} = request.params 
    const getDineOut = `SELECT * FROM dineout WHERE id=${id};` 
    const getData = await db.get(getDineOut)
    response.status(200) 
    response.send(getData)
})

app.get('/similaritem',authenticateToken,async (request,response)=>{
    const getitems = `SELECT * FROM similaritems;` 
    const getitem = await db.all(getitems) 
    response.send(getitem)
})

app.post("/login",async (request,response)=>{
    const {username,password} = request.body
    const getUser = `SELECT * FROM user WHERE username='${username}';`
    const getUserr = await db.get(getUser)
    if(getUserr === undefined){
        response.status(401);
        response.send("Invalid User")
    }else{
         const isUser = await bcrypt.compare(password,getUserr.password)  
         if(isUser === false){
            response.status(401);
            response.send("Invalid Password")
         }else{
            const payload = {
                username:username
            }
            const jwtToken = jwt.sign(payload,'SECRET')
            response.status(200) 
            response.send({jwtToken})
         }
    }
})

app.get("/search-suggestions",authenticateToken, async (request, response) => {
    const { search = "" } = request.query;
    
    if (search.trim() === "") {
        return response.status(200).json({ foodItems: [], dineOut: [], similarItems: [] });
    }

    const searchPattern = `%${search}%`;

    try {
        const foodItemsPromise = db.all(
            `SELECT id, title FROM fooditem WHERE title LIKE ? LIMIT 5`, 
            [searchPattern]
        );
        
        const dineOutPromise = db.all(
            `SELECT id, title FROM dineout WHERE title LIKE ? LIMIT 5`, 
            [searchPattern]
        );

        const similarItemsPromise = db.all(
            `SELECT id, title FROM similaritems WHERE title LIKE ? LIMIT 5`, 
            [searchPattern]
        );

        const [foodItems, dineOut, similarItems] = await Promise.all([
            foodItemsPromise, 
            dineOutPromise,
            similarItemsPromise
        ]);

        response.status(200).json({ foodItems, dineOut, similarItems });
    } catch (error) {
        response.status(500).send({ error: error.message });
    }
});

app.get('/profile', authenticateToken, async (request, response) => {
    try {
        const { username } = request; 

        const getUserDetailsQuery = `SELECT id, username FROM user WHERE username = '${username}';`;
        const userDetails = await db.get(getUserDetailsQuery);

        if (userDetails === undefined) {
            response.status(404);
            return response.send("User not found");
        }

        response.status(200)
        response.send({userDetails})

    } catch (error) {
        response.status(500)
        response.send({ error: error.message });
    }
});

