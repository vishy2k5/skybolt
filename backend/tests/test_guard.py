import pytest
from fastapi.testclient import TestClient

from skybolt.config import Settings
from skybolt.main import create_app

MIA = {"name": "Mia"}


@pytest.fixture
def client(tmp_path):
    s = Settings(db_path=tmp_path / "t.db", host="127.0.0.1", port=8000, ui_dir=tmp_path / "none",
                 allowed_hosts=("Pi.example.ts.net",))
    with TestClient(create_app(s), base_url="http://127.0.0.1:8000") as c:
        yield c


@pytest.mark.parametrize("host", ["127.0.0.1:8000", "localhost:8000", "[::1]:8000", "192.168.1.20:8000", "pi.example.ts.net"])
def test_own_page_works(client, host):
    assert client.get("/api/members", headers={"Host": host}).status_code == 200
    r = client.post("/api/members", json=MIA, headers={"Host": host, "Origin": f"http://{host}"})
    assert r.status_code == 201


def test_scripts_without_an_origin_work(client):
    assert client.post("/api/members", json=MIA).status_code == 201


@pytest.mark.parametrize("origin", ["https://evil.example", "null", "http://127.0.0.1:3000", "http://localhost:8000"])
def test_other_sites_cannot_write(client, origin):
    mia = client.post("/api/members", json=MIA).json()["id"]
    h = {"Origin": origin}
    assert client.post("/api/google/disconnect", headers=h).status_code == 403
    assert client.delete(f"/api/members/{mia}", headers=h).status_code == 403
    assert len(client.get("/api/members").json()) == 1


@pytest.mark.parametrize("host", ["evil.example:8000", "127.0.0.1.evil.example", "localhost.evil.example", "", "[bad"])
def test_unknown_host_names_are_refused(client, host):
    assert client.get("/api/members", headers={"Host": host}).status_code == 403
    r = client.post("/api/google/disconnect", headers={"Host": host, "Origin": f"http://{host}"})
    assert r.status_code == 403
