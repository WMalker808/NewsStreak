from flask import Flask, render_template, jsonify, request
from datetime import datetime, timedelta
import random

app = Flask(__name__)

random.seed(42)


def generate_streak_calendar(current_streak=23):
    today = datetime.now().date()
    calendar = []
    for i in range(90, -1, -1):
        date = today - timedelta(days=i)
        if i < current_streak:
            read = True
        elif i == current_streak:
            read = False  # the break point
        elif i < 40:
            read = random.random() > 0.35
        elif i < 65:
            read = random.random() > 0.45
        else:
            read = random.random() > 0.55
        articles = random.randint(2, 9) if read else 0
        calendar.append({
            "date": date.isoformat(),
            "weekday": date.weekday(),
            "read": read,
            "articles": articles,
        })
    return calendar


MOCK_DATA = {
    "7d": {
        "period_label": "Last week",
        "total_articles": 29,
        "reading_hours": 6,
        "avg_per_day": 4.1,
        "top_tags": [
            {"tag": "Politics", "count": 9},
            {"tag": "Climate crisis", "count": 6},
            {"tag": "UK news", "count": 5},
            {"tag": "World news", "count": 4},
            {"tag": "Science", "count": 3},
            {"tag": "Technology", "count": 1},
            {"tag": "Health", "count": 1},
        ],
        "reading_by_hour": [0, 0, 0, 0, 0, 1, 2, 8, 14, 10, 6, 4, 7, 9, 5, 3, 2, 3, 8, 16, 18, 11, 5, 2],
        "top_sections": [
            {"section": "Politics", "count": 11, "color": "#052962"},
            {"section": "Environment", "count": 7, "color": "#4a7c59"},
            {"section": "World", "count": 5, "color": "#005689"},
            {"section": "Science", "count": 4, "color": "#6b4c9a"},
            {"section": "Culture", "count": 2, "color": "#c70000"},
        ],
    },
    "30d": {
        "period_label": "Last 30 days",
        "total_articles": 127,
        "reading_hours": 28,
        "avg_per_day": 4.2,
        "top_tags": [
            {"tag": "Politics", "count": 38},
            {"tag": "Climate crisis", "count": 24},
            {"tag": "UK news", "count": 21},
            {"tag": "World news", "count": 17},
            {"tag": "Science", "count": 14},
            {"tag": "Technology", "count": 8},
            {"tag": "Health", "count": 5},
        ],
        "reading_by_hour": [1, 0, 0, 0, 1, 2, 4, 14, 26, 20, 12, 9, 16, 18, 11, 7, 5, 7, 16, 30, 36, 22, 12, 5],
        "top_sections": [
            {"section": "Politics", "count": 43, "color": "#052962"},
            {"section": "Environment", "count": 27, "color": "#4a7c59"},
            {"section": "World", "count": 22, "color": "#005689"},
            {"section": "Science", "count": 18, "color": "#6b4c9a"},
            {"section": "Culture", "count": 17, "color": "#c70000"},
        ],
    },
    "90d": {
        "period_label": "Last 3 months",
        "total_articles": 387,
        "reading_hours": 84,
        "avg_per_day": 4.3,
        "top_tags": [
            {"tag": "Politics", "count": 112},
            {"tag": "Climate crisis", "count": 78},
            {"tag": "UK news", "count": 67},
            {"tag": "World news", "count": 54},
            {"tag": "Science", "count": 41},
            {"tag": "Technology", "count": 22},
            {"tag": "Health", "count": 13},
        ],
        "reading_by_hour": [2, 1, 0, 0, 1, 3, 6, 18, 32, 24, 15, 11, 19, 22, 13, 9, 6, 9, 20, 34, 40, 26, 14, 6],
        "top_sections": [
            {"section": "Politics", "count": 131, "color": "#052962"},
            {"section": "Environment", "count": 82, "color": "#4a7c59"},
            {"section": "World", "count": 68, "color": "#005689"},
            {"section": "Science", "count": 56, "color": "#6b4c9a"},
            {"section": "Culture", "count": 50, "color": "#c70000"},
        ],
    },
    "all": {
        "period_label": "All time",
        "total_articles": 1842,
        "reading_hours": 312,
        "avg_per_day": 4.1,
        "top_tags": [
            {"tag": "Politics", "count": 423},
            {"tag": "Climate crisis", "count": 287},
            {"tag": "UK news", "count": 251},
            {"tag": "World news", "count": 198},
            {"tag": "Science", "count": 156},
            {"tag": "Technology", "count": 134},
            {"tag": "Health", "count": 98},
        ],
        "reading_by_hour": [2, 1, 0, 0, 1, 3, 8, 24, 31, 18, 12, 9, 15, 22, 11, 8, 6, 12, 28, 35, 29, 18, 10, 5],
        "top_sections": [
            {"section": "Politics", "count": 625, "color": "#052962"},
            {"section": "Environment", "count": 389, "color": "#4a7c59"},
            {"section": "World", "count": 298, "color": "#005689"},
            {"section": "Science", "count": 241, "color": "#6b4c9a"},
            {"section": "Culture", "count": 289, "color": "#c70000"},
        ],
    },
}

READER = {
    "name": "Will",
    "member_since": "March 2019",
    "current_streak": 23,
    "longest_streak": 47,
    "reading_personality": "The Political Animal",
    "reading_personality_desc": (
        "You devour political analysis and hold power to account. "
        "Your reading habits put you in the top 4% of Guardian political readers — "
        "and you haven't missed a major story yet."
    ),
    "fun_facts": [
        "You've read the equivalent of 12 novels this year",
        "Your peak reading time is 8pm — right when the big stories break",
        "You discovered 6 new topics you'd never read before",
        "Tuesday is your most consistent reading day",
    ],
    "badges": [
        {"name": "Early Bird", "desc": "Read before 7am for 5 days", "icon": "sunrise", "earned": True},
        {"name": "Night Owl", "desc": "Read after 10pm for 5 days", "icon": "moon", "earned": True},
        {"name": "Streak Master", "desc": "30-day reading streak", "icon": "flame", "earned": False, "progress": 23, "target": 30},
        {"name": "Political Junkie", "desc": "Read 100 politics articles", "icon": "landmark", "earned": True},
        {"name": "Globe Trotter", "desc": "Read news from 10 countries", "icon": "globe", "earned": True},
        {"name": "Deep Diver", "desc": "Read 5 long-reads in a week", "icon": "book-open", "earned": False, "progress": 3, "target": 5},
        {"name": "Climate Aware", "desc": "Read 50 environment articles", "icon": "leaf", "earned": True},
        {"name": "Centurion", "desc": "100 articles in a month", "icon": "trophy", "earned": True},
    ],
    "streak_calendar": generate_streak_calendar(23),
}


@app.route("/")
def index():
    return render_template("index.html", reader=READER, initial_data=MOCK_DATA["7d"])


@app.route("/api/stats")
def api_stats():
    period = request.args.get("period", "30d")
    if period not in MOCK_DATA:
        period = "7d"
    data = {**MOCK_DATA[period], "current_streak": READER["current_streak"], "longest_streak": READER["longest_streak"]}
    return jsonify(data)


if __name__ == "__main__":
    app.run(debug=True, port=5050)
