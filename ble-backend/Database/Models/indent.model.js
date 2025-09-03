const {Schema,model}=require("mongoose")

const orderSchema=new Schema({
    order_no:
    {
      type:String,
      required:true
    },
    order_status:
    {
        type:String,
        required:true
    },
    order_name:
    {
        type:String,
        required:true
    },
});
const Orders = model("Orders", orderSchema);
module.exports = Orders;