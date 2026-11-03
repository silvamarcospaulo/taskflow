from datetime import date, timedelta

API = "/api/v1"
PASSWORD = "my-secure-password-123"
TODAY = date.today()
DUE_DATE = (TODAY + timedelta(days=7)).isoformat()

def register(client, name, email):
    response = client.post(f"{API}/auth/register", json={"name": name, "email": email, "password": PASSWORD})
    assert response.status_code == 201, response.text
    return response.json()

def login(client, email):
    response = client.post(f"{API}/auth/login", json={"email": email, "password": PASSWORD})
    assert response.status_code == 200, response.text
    return response.json()

def create_project(client):
    response = client.post(f"{API}/projects", json={"name": "Projeto Acadêmico", "description": "Desenvolvimento", "due_date": DUE_DATE})
    assert response.status_code == 201, response.text
    return response.json()

def test_full_project_task_kanban_calendar_flow(client):
    creator = register(client, "Criador", "owner@example.com")
    assignee = register(client, "Colaborador", "member@example.com")
    login(client, creator["email"])
    project = create_project(client)
    project_id = project["id"]
    response = client.post(f"{API}/projects/{project_id}/members", json={"email": assignee["email"]})
    assert response.status_code == 201
    response = client.post(f"{API}/projects/{project_id}/tasks", json={"title": "Preparar demonstração", "due_date": DUE_DATE, "assigned_to_id": assignee["id"]})
    assert response.status_code == 201
    task = response.json()
    assert task["status"] == "TODO"
    response = client.patch(f"{API}/tasks/{task['id']}/status", json={"status": "DONE"})
    assert response.status_code == 200
    assert response.json()["status"] == "DONE"
    assert client.get(f"{API}/projects/{project_id}/tasks").json()[0]["status"] == "DONE"
    response = client.get(f"{API}/calendar", params={"start": TODAY.isoformat(), "end": DUE_DATE})
    assert response.status_code == 200
    assert len(response.json()) == 2
    assert {event["event_type"] for event in response.json()} == {"PROJECT_DUE", "TASK_DUE"}

def test_authorization_and_member_removal(client):
    owner = register(client, "Proprietário", "owner@example.com")
    member = register(client, "Membro", "member@example.com")
    outsider = register(client, "Pessoa externa", "outsider@example.com")
    login(client, owner["email"])
    project = create_project(client)
    project_id = project["id"]
    client.post(f"{API}/projects/{project_id}/members", json={"email": member["email"]})
    task = client.post(f"{API}/projects/{project_id}/tasks", json={"title": "Tarefa atribuída", "due_date": DUE_DATE, "assigned_to_id": member["id"]}).json()
    assert client.delete(f"{API}/projects/{project_id}/members/{member['id']}").status_code == 409
    assert client.delete(f"{API}/projects/{project_id}/members/{owner['id']}").status_code == 409
    assert client.post(f"{API}/projects/{project_id}/tasks", json={"title": "Fora do projeto", "due_date": DUE_DATE, "assigned_to_id": outsider["id"]}).status_code == 409
    assert client.patch(f"{API}/tasks/{task['id']}", json={"assigned_to_id": None}).status_code == 200
    assert client.delete(f"{API}/projects/{project_id}/members/{member['id']}").status_code == 204
    login(client, outsider["email"])
    assert client.get(f"{API}/projects/{project_id}").status_code == 403
    assert client.get(f"{API}/projects/{project_id}/tasks").status_code == 403
    assert client.get(f"{API}/calendar", params={"start": TODAY.isoformat(), "end": DUE_DATE}).json() == []

def test_registration_login_and_validations(client):
    register(client, "Criador", "OWNER@EXAMPLE.COM")
    assert client.post(f"{API}/auth/register", json={"name": "Outro", "email": "owner@example.com", "password": PASSWORD}).status_code == 409
    assert client.post(f"{API}/auth/login", json={"email": "owner@example.com", "password": "incorrect-password"}).status_code == 401
    assert client.get(f"{API}/projects").status_code == 401
    login(client, "owner@example.com")
    assert client.post(f"{API}/projects", json={"name": "", "due_date": DUE_DATE}).status_code == 422
    assert client.post(f"{API}/projects", json={"name": "Projeto", "due_date": DUE_DATE}).status_code == 201
    assert client.post(f"{API}/auth/logout").status_code == 204
    assert client.get(f"{API}/auth/me").status_code == 401

def test_cross_origin_mutation_rejected(client):
    response = client.post(f"{API}/auth/register", headers={"Origin": "https://external.test"}, json={"name": "Usuário", "email": "origin@example.com", "password": PASSWORD})
    assert response.status_code == 403

def test_project_permissions_and_task_updates(client):
    owner = register(client, "Proprietário", "owner@example.com")
    member = register(client, "Colaborador", "member@example.com")
    login(client, owner["email"])
    project = create_project(client)
    project_id = project["id"]
    assert client.post(f"{API}/projects/{project_id}/members", json={"email": member["email"]}).status_code == 201
    assert client.post(f"{API}/projects/{project_id}/members", json={"email": member["email"]}).status_code == 409
    login(client, member["email"])
    assert client.patch(f"{API}/projects/{project_id}", json={"name": "Novo nome"}).status_code == 403
    assert client.post(f"{API}/projects/{project_id}/members", json={"email": owner["email"]}).status_code == 403
    task_response = client.post(f"{API}/projects/{project_id}/tasks", json={"title": "Tarefa de membro", "due_date": DUE_DATE})
    assert task_response.status_code == 201
    task_id = task_response.json()["id"]
    assert client.patch(f"{API}/tasks/{task_id}", json={"title": "Tarefa atualizada", "assigned_to_id": member["id"]}).status_code == 200
    assert client.patch(f"{API}/tasks/{task_id}/status", json={"status": "INVALID"}).status_code == 422
    assert client.patch(f"{API}/tasks/{task_id}/status", json={"status": "IN_PROGRESS"}).json()["status"] == "IN_PROGRESS"
    assert client.get(f"{API}/projects/{project_id}/tasks").json()[0]["assigned_to_id"] == member["id"]
