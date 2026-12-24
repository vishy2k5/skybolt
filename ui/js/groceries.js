// Ready-made grocery items for the Add picker, by aisle, each with an icon from js/icons.js. Edit freely: the list items
// themselves are plain names, so renaming or removing a preset here never touches what is already on a list.
// The family's own items (made in the picker, with an icon picked there) are stored by the backend: /api/shopping/custom.

export const AISLES = [
  { id: 'veg', name: 'Vegetables', items: [
    ['Onions', 'onion'], ['Tomatoes', 'tomato'], ['Potatoes', 'potato'], ['Carrots', 'carrot'], ['Spinach', 'greens'],
    ['Coriander', 'greens'], ['Curry leaves', 'greens'], ['Green chillies', 'chili'], ['Ginger', 'ginger'], ['Garlic', 'garlic'],
    ['Cucumber', 'cucumber'], ['Bell peppers', 'pepper'], ['Broccoli', 'broccoli'], ['Eggplant', 'eggplant'], ['Coconut', 'coconut'],
  ] },
  { id: 'fruit', name: 'Fruit', items: [['Bananas', 'banana'], ['Apples', 'apple'], ['Lemons', 'lemon'], ['Grapes', 'grapes']] },
  { id: 'grains', name: 'Rice and grains', items: [
    ['Rice', 'rice'], ['Idli rice', 'rice'], ['Atta', 'sack'], ['Rava', 'sack'], ['Oats', 'sack'], ['Bread', 'bread'], ['Pasta', 'noodles'],
  ] },
  { id: 'dal', name: 'Dals and lentils', items: [['Toor dal', 'lentils'], ['Urad dal', 'lentils'], ['Moong dal', 'lentils'], ['Chana dal', 'lentils']] },
  { id: 'meat', name: 'Meat and poultry', items: [['Chicken', 'chicken'], ['Mutton', 'meat'], ['Ground meat', 'meat'], ['Fish', 'fish'], ['Shrimp', 'shrimp']] },
  { id: 'dairy', name: 'Dairy and eggs', items: [
    ['Milk', 'milk'], ['Eggs', 'egg'], ['Curd', 'curd'], ['Paneer', 'cheese'], ['Cheese', 'cheese'], ['Butter', 'butter'], ['Ghee', 'jar'],
  ] },
  { id: 'pantry', name: 'Pantry and spices', items: [
    ['Cooking oil', 'oil'], ['Salt', 'salt'], ['Sugar', 'sack'], ['Tamarind', 'jar'], ['Sambar powder', 'jar'], ['Coffee', 'coffee'],
    ['Tea', 'coffee'], ['Canned beans', 'can'],
  ] },
].map(a => ({ ...a, items: a.items.map(([name, icon]) => ({ name, icon })) }));

// Icons offered for an item of your own, in the order shown.
export const CUSTOM_ICONS = ['onion', 'tomato', 'potato', 'carrot', 'greens', 'broccoli', 'pepper', 'chili', 'garlic', 'ginger',
  'cucumber', 'eggplant', 'coconut', 'banana', 'apple', 'lemon', 'grapes', 'rice', 'bread', 'sack', 'noodles', 'lentils', 'chicken',
  'meat', 'fish', 'shrimp', 'egg', 'milk', 'curd', 'cheese', 'butter', 'oil', 'salt', 'jar', 'can', 'coffee', 'cart', 'box', 'star',
  'heart', 'tag'];

const PRESET = new Map(AISLES.flatMap(a => a.items).map(i => [i.name.toLowerCase(), i.icon]));

// The icon for a name on the list, if it matches one of your own items or a preset (yours win), else null.
export function iconFor(name, custom = []) {
  const key = name.trim().toLowerCase();
  return custom.find(c => c.name.toLowerCase() === key)?.icon ?? PRESET.get(key) ?? null;
}
