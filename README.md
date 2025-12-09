# 📦 Inventory Management System

A modern, easy-to-use web application for managing retail store inventory.

## Features

- **Browse Products**: View all products in a clean, card-based grid layout
- **Add Products**: Add new products with name, description, price, quantity, and category
- **Edit Products**: Update product information with an intuitive modal interface
- **Delete Products**: Remove products from inventory with confirmation
- **Update Quantity**: Quick quantity adjustments with +/- buttons or direct input
- **Search & Filter**: Search products by name/description and filter by category
- **Sort Options**: Sort by name, price (ascending/descending), or quantity
- **Stock Status**: Visual indicators for out of stock, low stock, and in stock items
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices

## Technology Stack

- **Backend**: Node.js with Express
- **Database**: SQLite (local database with 20 pre-populated products)
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Design**: Modern, clean UI with smooth animations and transitions

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/mwhuttunen-creator/testilabran-erikoisuudet.git
   cd testilabran-erikoisuudet
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the server:
   ```bash
   npm start
   ```

4. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

## Usage

### Adding a Product
1. Fill in the "Add New Product" form at the top of the page
2. Enter product name, category, price, quantity, and description
3. Click "Add Product"

### Editing a Product
1. Click the "Edit" button on any product card
2. Update the product information in the modal
3. Click "Save Changes"

### Updating Quantity
- Use the +/- buttons for quick adjustments
- Or type directly in the quantity input field

### Deleting a Product
1. Click the "Delete" button on any product card
2. Confirm the deletion when prompted

### Searching and Filtering
- Use the search box to find products by name, description, or category
- Select a category from the dropdown to filter by category
- Use the sort dropdown to organize products by different criteria

## Database

The application uses SQLite with a file-based database (`inventory.db`) that is created automatically on first run. The database comes pre-populated with 20 sample products across various categories including:
- Electronics
- Furniture
- Stationery
- Office Supplies
- Accessories
- Appliances

## API Endpoints

- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get a single product
- `POST /api/products` - Create a new product
- `PUT /api/products/:id` - Update a product
- `PATCH /api/products/:id/quantity` - Update product quantity
- `DELETE /api/products/:id` - Delete a product

## Project Structure

```
testilabran-erikoisuudet/
├── server.js           # Express server and API routes
├── package.json        # Project dependencies
├── inventory.db        # SQLite database (auto-generated)
├── public/
│   ├── index.html     # Main HTML page
│   ├── styles.css     # CSS styles
│   └── app.js         # Frontend JavaScript
└── README.md          # This file
```

## License

MIT
