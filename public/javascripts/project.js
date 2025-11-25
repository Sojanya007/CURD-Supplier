function showPicture()
{
    const file=supplypicture.files[0]
    sp.width=50
    sp.src=URL.createObjectURL(file)
   
}
$(document).ready(function(){

$.get('/supplys/fillstate',function(response){
 response.data.map((item)=>{
    $('#stateid').append($('<option>').text(item.statename).val(item.stateid))
 })


})

$('#stateid').change(function(){


    $.get('/supplys/fillcity',{stateid:$('#stateid').val()},function(response){
    $('#cityid').empty()
    $('#cityid').append($('<option>').text('Select City'))
    response.data.map((item)=>{
    $('#cityid').append($('<option>').text(item.cityname).val(item.cityid))
    })
    })

})

    
})