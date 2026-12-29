const searchParams = new URLSearchParams(window.location.search);
let practice = searchParams.get('q');
loadSwim(`/content/${practice}.swim.json`);

async function loadSwim(swim) {
    await fetch(swim)
        .then(res => res.json())
        .then(res => {
            // Set the title
            document.getElementById("title").innerText = res.title;
            document.title = res.title;

            // Set the date
            let date = res.date;
            date = date.replace(/-/g, '/');
            document.getElementById("date").innerText = date;

            // Tags
            res.tags?.forEach(tag => {
                let elem = document.createElement('p');
                elem.className = "tag";
                elem.textContent = tag;
                document.getElementById("meta").appendChild(elem);
            });

            // Set sections
            let total = 0;
            let item;
            res.body?.forEach(section => {
                let sectionTitle = Object.keys(section)[0];
                // Keep the heading, distance and first exercise on the same page.
                item = addItem();
                let heading = document.createElement('div');
                heading.className = "section-heading";
                item.appendChild(heading);

                let title = document.createElement('h2');
                title.textContent = sectionTitle;
                heading.appendChild(title);

                let distance = document.createElement('p');
                distance.className = "distance";
                heading.appendChild(distance);

                let sectionTotal = 0;

                // Create exercises
                let i = 1;
                section[sectionTitle].forEach(data => {
                    if (i > 1) item = addItem();
                    let exercise = document.createElement('div');
                    exercise.className = "exercise";

                    let number = document.createElement('p');
                    number.className = "number";
                    number.innerText = `${i}.`;
                    exercise.appendChild(number);
                    i++;

                    let details = document.createElement('p');
                    details.className = "details";
                    details.innerText = `${data.repetitions} x ${data.distance} ${data.stroke}`;
                    exercise.appendChild(details);

                    sectionTotal += data.repetitions * data.distance;

                    let description = document.createElement('p');
                    description.className = "description";
                    description.innerText = data.cycle ? `@${data.cycle} ${data.description}` : data.description;
                    exercise.appendChild(description);

                    item.appendChild(exercise);
                })

                distance.textContent = `${sectionTotal} ${res.measurement}.`;
                total += sectionTotal;
            })

            // Compute total distance
            let totalDistance = document.createElement('p');
            totalDistance.className = "distance";
            totalDistance.id = "total";
            totalDistance.textContent = `${total} ${res.measurement}.`;

            // Include the total in the last item's measured height.
            (item || addItem()).appendChild(totalDistance);
        })

    await document.fonts.ready;
    paginate();
}

function addItem() {
    const item = document.createElement('div');
    item.className = "item";
    document.getElementById("body").appendChild(item);
    return item;
}

function paginate() {
    const firstPage = document.querySelector(".page");
    const style = getComputedStyle(firstPage);
    const height = parseFloat(style.minHeight);
    const padding = parseFloat(style.paddingTop);
    let top = padding;
    let page = firstPage;

    // Measure once before moving any items. Offsets are relative to the page.
    const items = Array.from(document.querySelectorAll(".item"), item => ({
        item, start: item.offsetTop, end: item.offsetTop + item.offsetHeight
    }));

    // Keep up to one extra inch of content by sharing the overflow equally
    // between the top and bottom margins, leaving at least half an inch each.
    function fitPage(used) {
        const overflow = used - height;
        if (overflow > padding) return false;
        if (overflow > 0) page.style.paddingBlock = `${padding - overflow / 2}px`;
        return true;
    }

    if (fitPage(items[items.length - 1].end - top)) return;

    items.forEach(({ item, start, end }, index) => {
        // Move the first item off the title page only if it fits on a fresh page.
        if (!index && (fitPage(end - top) || end - start > height + padding)) return;

        if (end - top > height) {
            const next = document.createElement('div');
            next.className = "page";
            page.after(next);
            page = next;
            top = start;
            fitPage(end - top);
        }
        if (page !== firstPage) page.appendChild(item);
    });
}
