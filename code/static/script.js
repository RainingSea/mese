document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('postForm');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const postData = {
            title: form.title.value,
            content: form.content.value,
            id: Date.now()
        };
        fetch('/api/posts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(postData),
        })
        .then(response => response.json())
        .then(data => console.log('Post created:', data));
    });
});