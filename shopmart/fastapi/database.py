import mysql.connector
def get_connection():
    connection = mysql.connector.connect(
        host="localhost",
        user="root",
        password="Cathu@9827",
        database="college_db"
    )
    return connection
