.PHONY: dev up down logs test

dev:
	cd ../portfolio && npm run dev &
	cd . && npm run dev

up:
	docker compose up --build

down:
	docker compose down

logs:
	docker compose logs -f

test:
	cd . && npm test
	cd ../env-diff && npm test
	cd ../task-api && npm test
	cd ../live-cursors && npm test
	cd ../finance-tracker/server && npm test
	cd ../portfolio && npm test
