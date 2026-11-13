const foods = [
  {
    name: 'Hyderabadi Haleem - Single',
    description: 'A slow-cooked Hyderabad favorite made with meat, wheat, lentils, and warming spices until rich and tender. Sample menu listing near Hotel Shadab in Ghansi Bazaar; confirm seasonal availability with the venue.',
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/Haleem_hyderabadi.jpg/960px-Haleem_hyderabadi.jpg',
    rating: '4.6',
    price: 240,
    latitude: 17.3687527,
    longitude: 78.4755405,
  },
  {
    name: 'Pathar Ka Gosht',
    description: 'A Deccani-style mutton kebab traditionally seared on a heated stone with aromatic spices. Sample listing; check ingredients and availability with the restaurant.',
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/Pathar-ka-Gosht.jpg/960px-Pathar-ka-Gosht.jpg',
    rating: '4.5',
    price: 340,
  },
  {
    name: 'Double Ka Meetha',
    description: 'A much-loved Hyderabadi dessert of golden bread, gently simmered in sweetened milk and fragrant cardamom. Sample listing; check ingredients and availability with the restaurant.',
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Double_ka_Meetha-Bread_Pudding_%2814997594211%29.jpg/960px-Double_ka_Meetha-Bread_Pudding_%2814997594211%29.jpg',
    rating: '4.7',
    price: 140,
  },
  {
    name: 'Qubani Ka Meetha',
    description: 'A traditional Hyderabadi apricot dessert, often served with a cool, creamy topping. Sample listing; check ingredients and availability with the restaurant.',
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/Qubani_ka_Meetha_%28_Apricot_Sauce_with_Custard_%29.jpg/960px-Qubani_ka_Meetha_%28_Apricot_Sauce_with_Custard_%29.jpg',
    rating: '4.6',
    price: 160,
  },
  {
    name: 'Paradise Vegetable Biryani',
    description: 'Fragrant basmati rice layered with vegetables and spices for a satisfying meat-free biryani. Sample menu listing near Paradise in Secunderabad; confirm current availability with the venue.',
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/Vegetable_biryani_served_at_Paradise_Restaurant%2C_Hyderabad_01.jpg/960px-Vegetable_biryani_served_at_Paradise_Restaurant%2C_Hyderabad_01.jpg',
    rating: '4.4',
    price: 210,
    latitude: 17.4417049,
    longitude: 78.4874265,
  },
  {
    name: 'Nimrah Irani Chai',
    description: 'A creamy, slow-brewed Irani tea sample listing at Nimrah near Charminar Circle and Laad Bazaar. Confirm current menu and price with the cafe.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/1/1a/Irani_chai_and_osmania_biscuits.jpg',
    rating: '4.6',
    price: 40,
    latitude: 17.3613890,
    longitude: 78.4742856,
  },
  {
    name: 'Nimrah Osmania Biscuits',
    description: 'A lightly sweet, buttery tea biscuit sample listing at Nimrah near Charminar Circle and Laad Bazaar. Confirm current menu and price with the cafe.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/4/41/Osmania_biscuits_from_Hyderabad%2C_India.jpg',
    rating: '4.5',
    price: 60,
    latitude: 17.3613890,
    longitude: 78.4742856,
  },
  {
    name: 'Hotel Shadab Chicken Biryani',
    description: 'A sample Hyderabadi dum biryani menu listing near Hotel Shadab on High Court Road in Ghansi Bazaar. Confirm current menu and price with the restaurant.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/c/c0/Chicken_Hyderabadi_Biryani.JPG',
    rating: '4.7',
    price: 320,
    latitude: 17.3687527,
    longitude: 78.4755405,
  },
  {
    name: 'Pista House Haleem',
    description: 'A slow-cooked haleem sample listing near Pista House on Darul Shifa Road in the Charminar area. Confirm seasonal availability and price with the restaurant.',
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/Haleem_hyderabadi.jpg/960px-Haleem_hyderabadi.jpg',
    rating: '4.6',
    price: 260,
    latitude: 17.3619884,
    longitude: 78.4801587,
  },
  {
    name: 'Cafe Bahar Chicken Biryani',
    description: 'A sample Hyderabadi chicken biryani menu listing near Cafe Bahar on Hyderguda Main Road. Confirm current menu and price with the restaurant.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/5/5a/%22Hyderabadi_Dum_Biryani%22.jpg',
    rating: '4.5',
    price: 300,
    latitude: 17.3997190,
    longitude: 78.4785769,
  },
];

const restaurants = [
  {
    name: 'Shah Ghouse Café & Restaurant',
    description: 'A Hyderabad café and restaurant shown in this archival Commons photograph. Sample discovery listing; confirm current address, menu, hours, and booking directly with the venue.',
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Haleemjoint.jpg/960px-Haleemjoint.jpg',
    rating: '4.5',
  },
  {
    name: 'Nimrah Cafe & Bakery',
    description: 'Near Charminar Circle and Laad Bazaar in the Old City, known locally for Irani chai and tea-time snacks. Sample discovery listing; confirm current address, menu, and hours directly with the cafe.',
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/The_Charminar_from_Nimrah_Cafe.jpg/960px-The_Charminar_from_Nimrah_Cafe.jpg',
    rating: '4.4',
    latitude: 17.3613890,
    longitude: 78.4742856,
  },
  {
    name: 'Hotel Shadab',
    description: 'A well-known Old City restaurant on High Court Road in Ghansi Bazaar, associated with Hyderabadi biryani and haleem. Sample discovery listing; confirm current menu, hours, and prices directly with the venue.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/5/57/Shadab_hotel.JPG',
    rating: '4.5',
    latitude: 17.3687527,
    longitude: 78.4755405,
  },
  {
    name: 'Pista House - Charminar area',
    description: 'A Charminar-area branch mapped on Darul Shifa Road. Sample discovery listing; confirm the branch, menu, hours, and prices directly with the venue.',
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/The_Charminar_from_Nimrah_Cafe.jpg/960px-The_Charminar_from_Nimrah_Cafe.jpg',
    rating: '4.4',
    latitude: 17.3619884,
    longitude: 78.4801587,
  },
  {
    name: 'Cafe Bahar - Hyderguda',
    description: 'A central Hyderabad restaurant on Hyderguda Main Road. Sample discovery listing; confirm current menu, hours, and prices directly with the venue.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/5/5a/%22Hyderabadi_Dum_Biryani%22.jpg',
    rating: '4.5',
    latitude: 17.3997190,
    longitude: 78.4785769,
  },
  {
    name: 'Hotel Persis Paradise - Secunderabad',
    description: 'A Secunderabad restaurant on S.D. Road, near Jawahar Nagar. Sample discovery listing; confirm current menu, hours, and prices directly with the venue.',
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/Vegetable_biryani_served_at_Paradise_Restaurant%2C_Hyderabad_01.jpg/960px-Vegetable_biryani_served_at_Paradise_Restaurant%2C_Hyderabad_01.jpg',
    rating: '4.4',
    latitude: 17.4417049,
    longitude: 78.4874265,
  },
];

async function addSampleColumn(db, table) {
  const columns = await db.all(`PRAGMA table_info(${table})`);
  if (!columns.some(column => column.name === 'is_sample')) {
    await db.run(`ALTER TABLE ${table} ADD COLUMN is_sample INTEGER NOT NULL DEFAULT 0`);
  }
}

async function addFood(db, food) {
  const existingFood = await db.get('SELECT id FROM foods WHERE dish_name = ?', [food.name]);
  const existingDetail = await db.get('SELECT id FROM fooditem WHERE title = ?', [food.name]);

  if (existingFood && existingDetail && existingFood.id !== existingDetail.id) {
    throw new Error(`Catalog ID mismatch for food "${food.name}"`);
  }

  const maxFood = await db.get('SELECT MAX(id) AS id FROM foods');
  const maxDetail = await db.get('SELECT MAX(id) AS id FROM fooditem');
  const id = existingFood?.id ?? existingDetail?.id ?? Math.max(maxFood.id || 0, maxDetail.id || 0) + 1;
  const description = food.description;

  if (!existingFood) {
    await db.run(
      'INSERT INTO foods (id, dish_name, dish_decription, dish_url, rating, is_sample) VALUES (?, ?, ?, ?, ?, 1)',
      [id, food.name, description, food.image, food.rating],
    );
  } else {
    await db.run(
      'UPDATE foods SET dish_decription = ?, dish_url = ?, rating = ?, is_sample = 1 WHERE id = ?',
      [description, food.image, food.rating, id],
    );
  }

  if (!existingDetail) {
    await db.run(
      `INSERT INTO fooditem
        (id, fooditemimage1, fooditemimage2, fooditemimage3, fooditemimage4, title, description, price, cr, latitude, longitude, rating, is_sample)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [id, food.image, food.image, food.image, food.image, food.name, description, food.price, 'catalog-demo', food.latitude || null, food.longitude || null, food.rating],
    );
  } else {
    await db.run(
      `UPDATE fooditem
       SET fooditemimage1 = ?, fooditemimage2 = ?, fooditemimage3 = ?, fooditemimage4 = ?,
           description = ?, price = ?, cr = ?, latitude = COALESCE(?, latitude),
           longitude = COALESCE(?, longitude), rating = ?, is_sample = 1
       WHERE id = ?`,
      [food.image, food.image, food.image, food.image, description, food.price, 'catalog-demo', food.latitude || null, food.longitude || null, food.rating, id],
    );
  }
}

async function addRestaurant(db, restaurant) {
  const exactPlace = await db.get('SELECT id FROM restaurant WHERE place_name = ?', [restaurant.name]);
  const existingDetail = await db.get('SELECT id FROM dineout WHERE title = ?', [restaurant.name]);
  const pairedPlace = existingDetail
    ? await db.get('SELECT id FROM restaurant WHERE id = ?', [existingDetail.id])
    : null;

  if (exactPlace && existingDetail && exactPlace.id !== existingDetail.id) {
    throw new Error(`Catalog ID mismatch for restaurant "${restaurant.name}"`);
  }

  const maxPlace = await db.get('SELECT MAX(id) AS id FROM restaurant');
  const maxDetail = await db.get('SELECT MAX(id) AS id FROM dineout');
  const existingPlace = exactPlace || pairedPlace;
  const id = existingPlace?.id ?? existingDetail?.id ?? Math.max(maxPlace.id || 0, maxDetail.id || 0) + 1;

  if (!existingPlace) {
    await db.run(
      'INSERT INTO restaurant (id, place_name, place_description, place_url, restaurant_rating, latitude, longitude, is_sample) VALUES (?, ?, ?, ?, ?, ?, ?, 1)',
      [id, restaurant.name, restaurant.description, restaurant.image, restaurant.rating, restaurant.latitude || null, restaurant.longitude || null],
    );
  } else {
    await db.run(
      `UPDATE restaurant
       SET place_description = ?, place_url = ?, restaurant_rating = ?,
           latitude = COALESCE(?, latitude), longitude = COALESCE(?, longitude), is_sample = 1
       WHERE id = ?`,
      [restaurant.description, restaurant.image, restaurant.rating, restaurant.latitude || null, restaurant.longitude || null, id],
    );
  }

  if (!existingDetail) {
    await db.run(
      `INSERT INTO dineout
        (id, fooditemimage1, fooditemimage2, fooditemimage3, fooditemimage4, title, description, price, cr, is_sample)
       VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, 1)`,
      [id, restaurant.image, restaurant.image, restaurant.image, restaurant.image, restaurant.name, restaurant.description, 'dine_out'],
    );
  } else {
    await db.run(
      `UPDATE dineout
       SET fooditemimage1 = ?, fooditemimage2 = ?, fooditemimage3 = ?, fooditemimage4 = ?,
           description = ?, cr = ?, is_sample = 1
       WHERE id = ?`,
      [restaurant.image, restaurant.image, restaurant.image, restaurant.image, restaurant.description, 'dine_out', id],
    );
  }
}

async function seedCatalog(db) {
  await addSampleColumn(db, 'foods');
  await addSampleColumn(db, 'fooditem');
  await addSampleColumn(db, 'restaurant');
  await addSampleColumn(db, 'dineout');

  await db.run('BEGIN IMMEDIATE');
  try {
    for (const food of foods) {
      await addFood(db, food);
    }

    for (const restaurant of restaurants) {
      await addRestaurant(db, restaurant);
    }

    await db.run('COMMIT');
  } catch (error) {
    await db.run('ROLLBACK');
    throw error;
  }
}

module.exports = { seedCatalog };
