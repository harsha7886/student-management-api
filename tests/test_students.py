def test_create_student(client, sample_student_payload):
    response = client.post("/students/", json=sample_student_payload)
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == sample_student_payload["email"]
    assert "id" in data


def test_create_student_duplicate_email_returns_409(client, sample_student_payload):
    client.post("/students/", json=sample_student_payload)
    response = client.post("/students/", json=sample_student_payload)
    assert response.status_code == 409


def test_create_student_invalid_email_returns_422(client, sample_student_payload):
    payload = {**sample_student_payload, "email": "not-an-email"}
    response = client.post("/students/", json=payload)
    assert response.status_code == 422


def test_get_student(client, sample_student_payload):
    created = client.post("/students/", json=sample_student_payload).json()
    response = client.get(f"/students/{created['id']}")
    assert response.status_code == 200
    assert response.json()["email"] == sample_student_payload["email"]


def test_get_student_not_found_returns_404(client):
    response = client.get("/students/9999")
    assert response.status_code == 404


def test_list_students(client, sample_student_payload):
    client.post("/students/", json=sample_student_payload)
    client.post(
        "/students/",
        json={**sample_student_payload, "email": "second@example.com"},
    )
    response = client.get("/students/")
    assert response.status_code == 200
    assert len(response.json()) == 2


def test_update_student(client, sample_student_payload):
    created = client.post("/students/", json=sample_student_payload).json()
    response = client.put(f"/students/{created['id']}", json={"age": 22})
    assert response.status_code == 200
    assert response.json()["age"] == 22
    # unrelated fields stay unchanged
    assert response.json()["first_name"] == sample_student_payload["first_name"]


def test_update_student_not_found_returns_404(client):
    response = client.put("/students/9999", json={"age": 22})
    assert response.status_code == 404


def test_update_student_duplicate_email_returns_409(client, sample_student_payload):
    client.post("/students/", json=sample_student_payload)
    second = client.post(
        "/students/",
        json={**sample_student_payload, "email": "second@example.com"},
    ).json()

    response = client.put(
        f"/students/{second['id']}", json={"email": sample_student_payload["email"]}
    )
    assert response.status_code == 409


def test_delete_student(client, sample_student_payload):
    created = client.post("/students/", json=sample_student_payload).json()
    response = client.delete(f"/students/{created['id']}")
    assert response.status_code == 204

    follow_up = client.get(f"/students/{created['id']}")
    assert follow_up.status_code == 404


def test_delete_student_not_found_returns_404(client):
    response = client.delete("/students/9999")
    assert response.status_code == 404
