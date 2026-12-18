
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from database import get_connection

app = FastAPI(title="ShopMart API")


class Customer(BaseModel):
    customer_id: int
    name: str
    email: str
    phone: str
    city: str
    created_at: str


@app.get("/")
def home():
    return {"message": "Welcome to ShopMart FastAPI"}


# DATABASE TEST
@app.get("/db-test")
def test_database():
    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute("SELECT DATABASE()")
        result = cursor.fetchone()

        return {
            "message": "MySQL Connected Successfully",
            "database": result[0]
        }
    finally:
        cursor.close()
        connection.close()


# GET ALL CUSTOMERS
@app.get("/customers")
def get_customers():
    connection = get_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute("SELECT * FROM customers")
        return cursor.fetchall()
    finally:
        cursor.close()
        connection.close()


# GET CUSTOMER BY ID
@app.get("/customers/{customer_id}")
def get_customer(customer_id: int):
    connection = get_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT * FROM customers WHERE customer_id = %s",
            (customer_id,)
        )
        result = cursor.fetchone()

        if result is None:
            raise HTTPException(
                status_code=404,
                detail="Customer not found"
            )

        return result
    finally:
        cursor.close()
        connection.close()


# ADD CUSTOMER
@app.post("/customers")
def add_customer(customer: Customer):
    connection = get_connection()
    cursor = connection.cursor()

    query = """
    INSERT INTO customers
    (customer_id, name, email, phone, city, created_at)
    VALUES (%s, %s, %s, %s, %s, %s)
    """

    values = (
        customer.customer_id,
        customer.name,
        customer.email,
        customer.phone,
        customer.city,
        customer.created_at
    )

    try:
        cursor.execute(query, values)
        connection.commit()
        return {"message": "Customer added successfully"}

    except Exception as e:
        connection.rollback()
        raise HTTPException(status_code=400, detail=str(e))

    finally:
        cursor.close()
        connection.close()


# UPDATE CUSTOMER
@app.put("/customers/{customer_id}")
def update_customer(customer_id: int, customer: Customer):
    connection = get_connection()
    cursor = connection.cursor()

    query = """
    UPDATE customers
    SET name = %s, email = %s, phone = %s,
        city = %s, created_at = %s
    WHERE customer_id = %s
    """

    values = (
        customer.name,
        customer.email,
        customer.phone,
        customer.city,
        customer.created_at,
        customer_id
    )

    try:
        cursor.execute(query, values)

        if cursor.rowcount == 0:
            connection.rollback()
            raise HTTPException(
                status_code=404,
                detail="Customer not found or no changes made"
            )

        connection.commit()
        return {"message": "Customer updated successfully"}

    finally:
        cursor.close()
        connection.close()


# DELETE CUSTOMER
@app.delete("/customers/{customer_id}")
def delete_customer(customer_id: int):
    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            "DELETE FROM customers WHERE customer_id = %s",
            (customer_id,)
        )

        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="Customer not found"
            )

        connection.commit()
        return {"message": "Customer deleted successfully"}

    finally:
        cursor.close()
        connection.close()


# ==================================
# SHOPMART DASHBOARD API
# ==================================

@app.get("/dashboard")
def get_dashboard():

    connection = get_connection()
    cursor = connection.cursor(dictionary=True)

    try:

        # 1. TOTAL CUSTOMERS
        cursor.execute("""
            SELECT COUNT(*) AS total
            FROM customers
        """)
        total_customers = cursor.fetchone()["total"]


        # 2. TOTAL PRODUCTS
        cursor.execute("""
            SELECT COUNT(*) AS total
            FROM product
        """)
        total_products = cursor.fetchone()["total"]


        # 3. TOTAL ORDERS
        cursor.execute("""
            SELECT COUNT(*) AS total
            FROM orders
        """)
        total_orders = cursor.fetchone()["total"]


        # 4. TOTAL SALES
        cursor.execute("""
            SELECT COALESCE(SUM(amount), 0) AS total
            FROM payment
        """)
        total_sales = cursor.fetchone()["total"]


        # 5. PRODUCTS BY CATEGORY
        cursor.execute("""
            SELECT
                c.name AS category_name,
                COUNT(p.product_id) AS total_products
            FROM categories c
            LEFT JOIN product p
                ON c.category_id = p.category_id
            GROUP BY c.category_id, c.name
            ORDER BY total_products DESC
        """)
        categories = cursor.fetchall()


        # 6. ORDERS BY STATUS
        cursor.execute("""
            SELECT
                status,
                COUNT(*) AS total_orders
            FROM orders
            GROUP BY status
        """)
        order_status = cursor.fetchall()


        # 7. CUSTOMERS BY CITY
        cursor.execute("""
            SELECT
                city,
                COUNT(*) AS total_customers
            FROM customers
            GROUP BY city
            ORDER BY total_customers DESC
        """)
        customers_by_city = cursor.fetchall()


        # 8. RECENT ORDERS
        cursor.execute("""
            SELECT
                o.order_id,
                c.name AS customer_name,
                o.status
            FROM orders o
            INNER JOIN customers c
                ON o.customer_id = c.customer_id
            ORDER BY o.order_date DESC
            LIMIT 5
        """)
        recent_orders = cursor.fetchall()


        return {
            "total_customers": total_customers,
            "total_products": total_products,
            "total_orders": total_orders,
            "total_sales": float(total_sales or 0),
            "categories": categories,
            "order_status": order_status,
            "customers_by_city": customers_by_city,
            "recent_orders": recent_orders
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

    finally:
        cursor.close()
        connection.close()
