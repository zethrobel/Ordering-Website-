import React, {useEffect, useState, useRef} from "react";
import Items from "./Items";
import TitleHeaders from "./TitleHeaders";
import axios from "axios";

function Body() {
    const baseUrl = "http://localhost:4000";
    const [nassa, setNassa] = useState([]);
    const [supply, setSupply] = useState([]);
    const [equip, setEquip] = useState([]);
    const [inputValue, setInputValue] = useState({phone: "", TIN: ""})
    const [stockValue,setStockValue]=useState([]) 
    //Responsible for importing the quantity, name and price from Items.jsx
    const [addedItems, setAddedItems] = useState([]);
    const [itemsRevValue, setItemsRevValue] = useState([]);
    const [total, setTotal] = useState(0) // initial total
    const [clickedItems, setClickedItems] = useState([]); // check clicked items
    const [selectedSales,setSelectedSales] =useState("")
    const handleAddItem = (name, price, quantity) => {

        const newItem = {
            name,
            price,
            quantity
        }; //
        const newTotal = total + (price * quantity); // Calculate new total directly here

        setAddedItems(prevItems => [
            ...prevItems,
            newItem
        ]);

        setTotal(newTotal); // Update the total immediately

    };


    // Log added items whenever they change
    useEffect(() => {
        //console.log("Added items:", addedItems);
        addedItems.map(items => {
            console.log("Item: " + items.name)
            console.log("Price: " + items.price + " birr")
            console.log("Quantity: " + items.quantity)
        })

        // This will reset the array to empty array [] if the length of the array is
        // greater than 0, which means if length is 1 it will get cleared

        if (addedItems.length > 0) {
            setItemsRevValue(prev => [
                ...prev,
                ...addedItems
            ]); // Append added items to the review value

            setAddedItems([]);
        }

    }, [addedItems]);

    //Input handler
    function inputHandler(event) {
        let newValue = event.target.value
        let inputName = event.target.name

        setInputValue(preValue => {
            return {
                ...preValue,
                [inputName]: newValue
            }
        })

    }

    // Fetching data from the database
    useEffect(() => {
        //Medical equipment
        const fetchEquip = async () => {
            try {
                const equipRes = await axios.get(baseUrl + "/equipments");
                setEquip(equipRes.data);
                console.log("Fetched equipments:", equipRes.data); // Log the fetched data
            } catch (error) {
                console.error(error);
            }
        };
        fetchEquip();

        //Medical supplies

        const fetchSupply = async () => {
            try {
                const supplyRes = await axios.get(baseUrl + "/supply");
                setSupply(supplyRes.data)
                console.log("Fetched Supplies:", supplyRes.data); // Log the fetched data
            } catch (error) {
                console.error(error);
            }

        }
        fetchSupply()

        //Nassa Chemicals

        const fetchNassa = async () => {
            try {
                const nassaRes = await axios.get(baseUrl + "/nassa");
                setNassa(nassaRes.data)
                console.log("Fetched Chemicals:", nassaRes.data); // Log the fetched data
            } catch (error) {
                console.error(error);
            }
        }
        fetchNassa()

    }, []);


   // to determine the availability of the stock

    useEffect(() => {

        const stocker= async()=>{
            try{
                const stockRes= await axios.get(baseUrl + "/admin/stock")
                setStockValue(stockRes.data.data); // Accessing the 'data' property
                
            
            }
            catch(error)  {
                console.error("There was an error fetching the stock data!", error);
            }
        }
        
        stocker()
            
    }, []);

// Optionally, if you want to log stockValue after it is set
       useEffect(() => {
        console.log("Updated stock:", stockValue);
        
       }, [stockValue]);

// Function to handle dropdown selection
  // Function to handle dropdown selection
  const handleSelectSales = (event, value) => {
    event.preventDefault(); // Prevent default behavior (page scroll)
    setSelectedSales(value); // Update the state with the selected value
  };
 
  
   const orderHandler = async (e) => {
    
     if (!selectedSales) {
      alert("Please select a salesperson before placing an order.");
       e.preventDefault()
      return;
    }

    try {
        const orderData = {
            phone: inputValue.phone,
            TIN: inputValue.TIN,
            items: itemsRevValue,
            eachTotal:itemsRevValue.map(items=>(items.price*items.quantity)),
            Total: total,
            sales:selectedSales

        };
        
        const reviewRes = await axios.post(baseUrl + "/review", orderData);
        alert("Successfully Sent, Thank you for making Hamernassa your #1 choice ")
        console.log(reviewRes.data);
       
    } catch (error) {
        console.error(error);
        alert("Try again")
    }
   
};

    const handleItemClick = (name) => {
        setClickedItems(prev => [...prev, name]);
    };

    return (
        <div>

           <TitleHeaders
           // For medical equipment
           cartoonSize="Cartoon size 20pks for Surgical gauze and chemicals listed on this portion, 1 Ltr"
           title="Medical Equipments"
             />
               {equip.map(equipment => {
                // Check if the item is in stock
               
                const stockItem = stockValue.find(stock => stock.identifier === equipment.key);
                const isVisible = stockItem ? (stockItem.stockAvailable ? "" : "d-none") : ""; // Set Invisibility 
                const isClicked = clickedItems.includes(equipment.name); // clicked differentiator
                return (
                    <Items
                        key={equipment.key}
                        name={equipment.name}
                        price={equipment.price}
                        unit={equipment.unit}
                        isClicked={isClicked}  // pass the clicked background color
                        isVisible={isVisible} // Pass the calculated visibility class
                        onAddItem={handleAddItem} // Assuming this is defined elsewhere
                        onItemClick={handleItemClick}
                    />
                );
            })}
               
            

              <TitleHeaders
                //for Medical Supplies
               
                title="Medical Supplies"/> {
                supply.map((supplies) =>{
                 const stockItem = stockValue.find(stock => stock.identifier === supplies.key);
                 const isVisible = stockItem ? (stockItem.stockAvailable ? "" : "d-none") : ""; // Set Invisibility 
                 const isClicked = clickedItems.includes(supplies.name); // clicked differentiator
                  return (
                    <Items
                        key={supplies.key}
                        name={supplies.name}
                        price={supplies.price}
                        unit={supplies.unit}
                        isVisible={isVisible}
                        isClicked={isClicked}  // pass the clicked background color
                        onItemClick={handleItemClick}
                        onAddItem={handleAddItem}

                        />

                )
                })}

            <TitleHeaders
                //for Nassa Chemicals
                cartoonSize="Cartoon size 25 bottles for 1 Ltr, 120 bottles for 130ml and 324 bottles for 30ml"
                title="Nassa Chemicals"/> {

                nassa.map((chemicals) =>{ 
                    const stockItem = stockValue.find(stock => stock.identifier === chemicals.key);
                    const isVisible = stockItem ? (stockItem.stockAvailable ? "" : "d-none") : ""; // Set Invisibility 
                    const isClicked = clickedItems.includes(chemicals.name); // clicked differentiator
                    return (
                    <Items
                       
                        key={chemicals.key}
                        name={chemicals.name}
                        price={chemicals.price}
                        unit={chemicals.unit}
                        isVisible={isVisible}
                        isClicked={isClicked}  // pass the clicked background color
                        onItemClick={handleItemClick}
                        onAddItem={handleAddItem}/>
                        
                )})
                
            }

            <form>
                <div className="mb-3 row">
                    <label htmlFor="inputPassword" className="col-sm-2 col-form-label">Your Phone Number</label>
                    <div className="col-sm-10">
                        <input
                            type="number"
                            name="phone"
                            value={inputValue.phone}
                            onChange={inputHandler}
                            className="form-control"
                            id="inputPassword"
                            placeholder="eg. 09------00"/>
                    </div>
                </div>
                <div className="mb-3 row">
                    <label htmlFor="inputPassword" className="col-sm-2 col-form-label">TIN</label>
                    <div className="col-sm-10">
                        <input
                            type="number"
                            name="TIN"
                            value={inputValue.TIN}
                            onChange={inputHandler}
                            className="form-control"
                            id="inputPassword"
                            placeholder="eg. 0-----00"/>
                    </div>
                </div>
                <div className="mb-3 row">

                    <div className="col-sm-10">
                        {
                            itemsRevValue.map(items => (
                                <div>
                                    <input
                                        type="hidden"
                                        name="TIN"
                                        value={items.name}
                                        key={items.name}
                                        onChange={inputHandler}
                                        className="form-control"
                                        id="inputPassword"
                                        placeholder="eg. 0-----00"/>
                                </div>

                            ))
                        }

                    </div>
                </div>

                <div className="mb-3 row">
                    <label
                        htmlFor="exampleFormControlTextarea1"
                        className="form-label col-sm-2 col-form-label">Review</label>
                    <div className="col-sm-10">

                        <textarea
                            className="form-control"
                            id="exampleFormControlTextarea1"
                            name="review"
                            value={`Phone: ${inputValue
                                .phone}\nTIN: ${inputValue
                                .TIN}\nSelected Items with price:\n ${itemsRevValue
                                .map(item => "(" + item.name + "): " + item.price + "birr x " + item.quantity + "=" + item.price * item.quantity + "birr\n")} \nTotal: ${total}birr `}
                            rows="15"
                                 ></textarea>
                    </div>
                </div>
                <div className="d-flex justify-content-end">
                   <div className="dropdown">
                      <a className="btn btn-info dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                         {selectedSales || "Select your Sales"} {/* Display selected value or default text */}
                      </a>
                        <ul className="dropdown-menu">
                             {/* // Set value on click */}
                            <li><a className="dropdown-item" href="#"  onClick={(event) => handleSelectSales(event, "Robel")} >Robel</a> </li>
                            <li><a className="dropdown-item" href="#" onClick={(event) => handleSelectSales(event,"Mahider")}>Mahider </a> </li>
                       </ul>
                  </div>

      {/* Order button */}
                 <button type="submit" className="btn btn-outline-success text-end" onClick={orderHandler}> Order </button>
              </div>
            </form>
        </div>
    );
}

export default Body;
