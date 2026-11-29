const fixedRecipes={
  margherita:['Classic hand-tossed','Classic tomato','Mozzarella','Basil'],
  'hot-honey':['Classic hand-tossed','Classic tomato','Mozzarella','Spicy soppressata','Whipped ricotta','Chilli honey','Oregano'],
  truffle:['Classic hand-tossed','Creamy alfredo','Taleggio','Wild mushroom','Thyme','Truffle oil','Parmesan'],
  garden:['Classic hand-tossed','Classic tomato','Mozzarella','Zucchini','Sweet peppers','Kalamata olives','Basil pesto'],
  pepperoni:['Classic hand-tossed','Classic tomato','Mozzarella','Pepperoni'],
  burrata:['Classic hand-tossed','Creamy alfredo','Burrata','Confit garlic','Lemon','Basil','Pecorino']
};
export const inventorySeeds=[
  'Classic hand-tossed','Thin & crispy','Cheese burst','Whole wheat','Pan crust',
  'Classic tomato','Spicy peri peri','Smoky BBQ','Basil pesto','Creamy alfredo',
  'Mozzarella','Fior di latte mozzarella','Sharp cheddar','Aged parmesan','Vegan cheese',
  'Red onion','Capsicum','Wild mushroom','Heirloom tomato','Kalamata olives','Sweet corn','Jalapeños',
  'Basil','Spicy soppressata','Whipped ricotta','Chilli honey','Oregano','Taleggio','Thyme','Truffle oil','Parmesan','Zucchini','Sweet peppers','Burrata','Confit garlic','Lemon','Pecorino','Pepperoni'
];
export async function recipeFor(item,dbReady,memory,Product){
  if(String(item.key||'').startsWith('custom-')){
    const c=item.customization;
    if(!c||!c.base||!c.sauce||!c.cheese||!Array.isArray(c.toppings))return null;
    return[c.base,c.sauce,c.cheese,...c.toppings];
  }
  if(fixedRecipes[item.key])return fixedRecipes[item.key];
  const product=dbReady?await Product.findOne({key:item.key,active:true}).select('recipe'):memory.products.find(row=>row.key===item.key&&row.active!==false);
  return product?.recipe?.length?product.recipe:['Classic hand-tossed','Classic tomato','Mozzarella'];
}
