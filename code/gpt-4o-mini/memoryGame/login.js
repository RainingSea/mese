const loginData = fetch("data.json")
    .then(response => response.json())
    .then(data => {
        const users = data.users;
        // Logic for user authentication goes here
    });