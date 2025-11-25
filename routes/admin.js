var express = require('express');
var pool=require('./pool')
var {LocalStorage}=require("node-localstorage")
var localStorage=new LocalStorage('./scratch')
var router = express.Router();


const jwt = require('jsonwebtoken')

const dotnev = require('dotenv')
dotnev.config()

/* GET home page. */
router.get('/admin_login',function(req,res){
  try{
  var admin=JSON.parse(localStorage.getItem('Admin'))
  if(admin==null)
  res.render('adminlogin',{message:''});

  else
  res.render('dashboard',{data:admin,status:true,message:'Login Success'})
  }
  catch
  {
    res.render('adminlogin',{message:''});
  }
})

router.post('/check_login',function(req,res){
pool.query("select * from admins where (emailid=? or mobileno=?) and password=?",[req.body.emailid,req.body.mobileno,req.body.password],function(error,result){
if(error)
  {
    res.render('adminlogin',{data:[],status:false,message:'Database Error...Pls Contact With Admin'})
  }
  else
  {
    console.log("xxxxxxx:",result)
     if(result.length==1)
    { let jwtSecretKey = process.env.JWT_SECRET_KEY
      localStorage.setItem("Admin",JSON.stringify(result[0]))
      const token = jwt.sign({user:result[0]},jwtSecretKey,{
        expiresIn: '1h'
      })
      //res.json({token,data:result[0],status:true})
      res.render('dashboard',{data:result[0],token,status:true,message:'Login Success'})
    }
     else
     {
      //res.json({status:false})
      res.render('adminlogin',{data:[],status:false,message:'Invalid Email/Mobile Number/Password'})
     }
  }
})
})
router.get("/admin_logout",function(req,res){
localStorage.clear()
res.redirect('/admin/admin_login')
})
 
module.exports = router;
