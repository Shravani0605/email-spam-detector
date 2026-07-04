import joblib

model = joblib.load("spam_model.pkl")
vectorizer = joblib.load("vectorizer.pkl")

email = """
Congratulations!
You have won $1000.
Click here to claim your reward.
"""

email_vector = vectorizer.transform([email])

prediction = model.predict(email_vector)[0]

if prediction == 1:
    print("SPAM")
else:
    print("NOT SPAM")
