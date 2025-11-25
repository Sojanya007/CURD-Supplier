const express = require('express') 
const upload = require("./multer.js")
const pool = require("./pool.js")
const fs = require('fs')
const router = express.Router()
const verifyToken = require('./authMiddleWare.js')
var {LocalStorage}=require("node-localstorage")
var localStorage=new LocalStorage('./scratch')

router.get('/supply_interface', function (req, res) {
  try{
    var admin=JSON.parse(localStorage.getItem('Admin'))
    if(admin==null)
    res.render('adminlogin',{message:''});
  
    else
    res.render("supplyinterface",{message:""});
    }
    catch
    {
      res.render('adminlogin',{message:''});
    }
  
});

router.post('/submit_supplys',upload.single('supplypicture'), function (req, res) {

  try {
    console.log("BODY",req.body)
    console.log("FILE",req.file)
    pool.query("insert into supplyitems(supplierid, stateid, cityid, suppliername, firmname, address, advance, dueamount, advancedate, products, status, supplypicture) values(?,?,?,?,?,?,?,?,?,?,?,?)", [req.body.supplierid, req.body.stateid, req.body.cityid, req.body.suppliername, req.body.firmname, req.body.address, req.body.advance, req.body.dueamount, req.body.advancedate, req.body.products , req.body.status, req.file.filename], function (error, result) {
      if (error) {
        console.log("Error:", error)
        res.render('supplyinterface', { message: 'There is issue in database...Pls contact with data administrator' })
      }
      else {
        console.log("xxxxxxxxxxx",result)
        res.render('supplyinterface', { message: 'Data Submitted Successfully.....' })
      }

    })

  }
  catch (e) {
    res.render('supplyinterface', { message: 'Server Error...Pls contact with backed team' })
  }


})

router.get('/fillstate',function(req,res){
  try{
  pool.query("select * from state",function(error,result){
  if(error)
 {
   res.json({data:[],status:false,message:'Database Error..Pls contact with database administrator'})
 }
 else
 {
  res.json({data:result,status:true,message:'Success'})
 }
  })
}

catch(e)
{
  res.json({data:result,status:true,message:'Server Error..Pls contact with backed team'})
}
})
 

router.get('/fillcity',function(req,res){
  try{
  pool.query("select * from city where stateid=?",[req.query.stateid],function(error,result){
  if(error)
 {
   res.json({data:[],status:false,message:'Database Error..Pls contact with database administrator'})
 }
 else
 {
  res.json({data:result,status:true,message:'Success'})
 }
  })
}

catch(e)
{
  res.json({data:[],status:false,message:'Server Error..Pls contact with backed team'})
}
})


router.get('/display_all_supply',function(req,res){
  try{
    var admin=JSON.parse(localStorage.getItem('Admin'))
    if(admin==null)
    res.render('adminlogin',{message:''});
  
    else
     {
    
  try{
    pool.query("select P.*,(select S.statename from state S where S.stateid=P.stateid) as statename,(select C.cityname from city C where C.cityid=P.cityid) as cityname from supplyitems P",function(error,result){
    if(error)
        {
            res.render('displayallsupply',{status:false,data:[]})
        }
       else
       {
        res.render('displayallsupply',{status:true,data:result})
       }

    })
}
catch(e)
{
    res.render('displayallsupply',{status:false,data:[]})
}
       }
      }
      catch
      {
        res.render('adminlogin',{message:''});
      }
})

router.get('/show_product',function(req,res){

  pool.query("select P.*,(select S.statename from state S where S.stateid=P.stateid) as statename,(select C.cityname from city C where C.cityid=P.cityid) as cityname from supplyitems P where p.supplierid=?",[req.query.supplierid],function(error,result){
    if(error)
        {
            res.render('showproduct',{status:false,data:[]})
        }
       else
       {
        res.render('showproduct',{status:true,data:result[0]})
       }
      })
})

router.post('/update_product_data',function(req,res){
if(req.body.btn=="Edit")
  {
  pool.query("update supplyitems set  stateid=?, cityid=?, suppliername=?, firmname=?, address=?, advance=?, dueamount=?, advancedate=?, products=?, status=? where supplierid=?",[req.body.stateid,req.body.cityid, req.body.suppliername, req.body.firmname, req.body.address, req.body.advance, req.body.dueamount, req.body.advancedate, req.body.products , req.body.status, req.body.supplierid],function(error,result){
    if(error)
        {
            res.redirect('/supplys/display_all_supply')
        }
       else
       {
           res.redirect('/supplys/display_all_supply')
       }
  
      })
    }
    else
    {
      pool.query("delete from supplyitems where supplierid=?",[req.body.supplierid],function(error,result){
        if(error)
            {
                res.redirect('/supplys/display_all_supply')
            }
           else
           {  
             


            fs.unlink(`F:/supplier/public/images/${req.body.supplypicture}`,function(err){
              if(err)
                {
                  console.log(err)
                }
                else
                {
                  console.log("Deleted")
                }
            })










               res.redirect('/supplys/display_all_supply')
           }
      
          })
    }
    }) 


    router.get('/show_picture',function(req,res){
      console.log(req.query)
      res.render("showpicture" ,{data:req.query}) 
    })
    
router.post('/edit_picture',upload.single('supplypicture'),function(req,res){
  pool.query("update supplyitems set supplypicture=? where supplierid=?",[req.file.filename,req.body.supplierid],function(error,result){
  if(error)
    {res.redirect('/supplys/display_all_supply')}
  else
  { console.log(`F:/supplier/public/images/${req.body.oldsupplypicture}`)
    fs.unlink(`F:/supplier/public/images/${req.body.oldsupplypicture}`,function(err){ 
      if(err)
        {
          console.log(err)
        }
        else
        {
          console.log("Deleted")
        }
    })
    res.redirect('/supplys/display_all_supply')
    
  }


  })

})

router.get ('/supplyinterface',verifyToken, function(req, res, next){
  var result=JSON.parse(localStorage.getItem("ADMIN"))
  console.log(req.user)
  if(result)
    res.render('supplyinterface',{msg:'',result:result})
  else
   res.redirect("admin/adminlogin ")
})

module.exports = router