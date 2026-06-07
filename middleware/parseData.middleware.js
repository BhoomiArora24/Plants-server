export const parseAddPlantBody = (req, res, next) => {
  try {

    if (req.body?.availableSizes) {
      req.body.availableSizes = JSON.parse(req.body.availableSizes);
    }

    if (req.body?.shippingInfo) {
      req.body.shippingInfo = JSON.parse(req.body.shippingInfo);
    }

    next();
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON in request body",
    });
  }
};

export const parseAddItemBody = (req,res,next) =>{
  try{
    console.log(req.body.description);
    if(req.body?.description){
      req.body.description = JSON.parse(req.body.description);
    }
    
     if (req.body?.subCategory) {
      req.body.subCategory = JSON.parse(req.body.subCategory);
    }
    
     if (req.body?.shippingInfo) {
      req.body.shippingInfo= JSON.parse(req.body.shippingInfo);
    }

     if (req.body?.variants) {
      req.body.variants = JSON.parse(req.body.variants);
    }
    
    next()
  }catch{
    return res.status(400).json({
      success: false,
      message: "Invalid JSON in request body",
    });
  }
}

export const parseEditItemBody = (req,res,next) =>{
  try{

    if(req.body?.description){
      req.body.description = JSON.parse(req.body.description);
    }
  
     if (req.body?.subCategory) {
      req.body.subCategory = JSON.parse(req.body.subCategory);
    }
    
     if (req.body?.variants) {
      req.body.variants = JSON.parse(req.body.variants);
    }
     if (req.body?.shippingInfo) {
      req.body.shippingInfo= JSON.parse(req.body.shippingInfo);
    }
     
    next()
  }catch{
    return res.status(400).json({
      success: false,
      message: "Invalid JSON in request body",
    });
  }
}


const parseJSONFields = (fields = []) => {
  return (req, res, next) => {
    try {
      fields.forEach((field) => {
        if (typeof req.body[field] === "string") {
          req.body[field] = JSON.parse(req.body[field]);
        }
      });
      next();
    } catch (err) {
      return res.status(400).json({
        success: false,
        message: "Invalid JSON format in request body",
      });
    }
  };
};

export default parseJSONFields;
