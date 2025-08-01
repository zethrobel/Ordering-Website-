import React, { useState,useEffect } from "react";
import axios from "axios";

function Items(props){
 
   const [selectedItemQuantity,setSelectedItemQuantity] = useState("")
   function itemsHandler(event){
    setSelectedItemQuantity(event.target.value)
   }

    function addButtonHandler(event) {
        event.preventDefault() // Prevent the default form submission
        const quantityToAdd = selectedItemQuantity.trim() === "" ? "1" : selectedItemQuantity;
        props.onAddItem(props.name, props.price, quantityToAdd) // Call the parent function
      //trying to add a default value of if the user didn't fill the quantity input 
          props.onItemClick(props.name); // Notify parent that this item was clicked
        setSelectedItemQuantity(""); // Optionally clear the input after adding
    }
    
  
    
    return(                  
        <div>
           
         
          <div 
                 className={`row align ${props.isVisible} body-margins`} 
                style={props.isClicked ? { backgroundColor: "rgb(226, 244, 246)" } : {backgroundColor: "var(--bs-tertiary-bg)"}}>
                <div className="text-align col-lg-3 col-md-4 col">{props.name}</div>
                <div className="text-align col-lg-3 col-md-4 col">{props.price} birr</div>
                <div className="text-align col-lg-3 col-md-4 col">{props.unit}</div>
                <div className="text-align col-lg-3 col-md-12 col-sm-12">
                    <form className="row align form-row " onSubmit={addButtonHandler}>
                        <div className="col">
                            <label for="inputPassword2" className="visually-hidden"></label>
                            <input
                                type="text"
                                onChange={itemsHandler}
                                value={selectedItemQuantity}
                                className="form-control"
                                id="inputPassword2"
                                placeholder="Quantity"/>
                        </div>
                        <div className="col btn-align">
                            <button type="submit"  className=" btn btn-outline-success mb-3 ">Add</button>
                        </div>

                    </form>
                </div>
            </div>

            

        </div>
       
    )
}

export default Items