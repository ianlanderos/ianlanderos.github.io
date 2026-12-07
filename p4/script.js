// Array that stores all assignment objects
let assignments = [];

// Select HTML elements
const assignmentForm = document.getElementById("assignment-form");
const assignmentList = document.getElementById("assignment-list");
const assignmentTable = document.getElementById("assignment-table");
const assignmentMessage = document.getElementById("assignment-message");
const emptyMessage = document.getElementById("empty-message");
const overallGrade = document.getElementById("overall-grade");
const letterGrade = document.getElementById("letter-grade");
const totalPoints = document.getElementById("total-points");
const resetButton = document.getElementById("reset-button");
const finalForm = document.getElementById("final-form");
const finalResult = document.getElementById("final-result");


// Calculate a percentage from points earned and possible
// This function returns a value
function calculatePercentage(earned, possible) {
    if (possible === 0) {
        return 0;
    }

    return (earned / possible) * 100;
}


// Convert a percentage into a letter grade
function getLetterGrade(percentage) {
    if (percentage >= 90) {
        return "A";
    } else if (percentage >= 80) {
        return "B";
    } else if (percentage >= 70) {
        return "C";
    } else if (percentage >= 60) {
        return "D";
    } else {
        return "F";
    }
}


// Calculate total points using a loop
function calculateTotals() {
    let earned = 0;
    let possible = 0;

    for (let assignment of assignments) {
        earned += assignment.earned;
        possible += assignment.possible;
    }

    return {
        earned: earned,
        possible: possible
    };
}


// Update the overall grade displayed on the website
// This function does not return a value
function updateOverallGrade() {
    const totals = calculateTotals();

    totalPoints.textContent =
        totals.earned + " / " + totals.possible + " total points";

    if (assignments.length === 0) {
        overallGrade.textContent = "--%";
        letterGrade.textContent = "--";
    } else {
        const percentage = calculatePercentage(
            totals.earned,
            totals.possible
        );

        overallGrade.textContent = percentage.toFixed(1) + "%";
        letterGrade.textContent = getLetterGrade(percentage);
    }
}


// Create and display the assignment table
function displayAssignments() {
    assignmentList.innerHTML = "";

    if (assignments.length === 0) {
        emptyMessage.hidden = false;
        assignmentTable.hidden = true;
    } else {
        emptyMessage.hidden = true;
        assignmentTable.hidden = false;
    }

    assignments.forEach(function(assignment, index) {

        const percentage = calculatePercentage(
            assignment.earned,
            assignment.possible
        );

        // Create a new table row
        const row = document.createElement("tr");

        // Create the assignment name cell
        const nameCell = document.createElement("td");
        nameCell.textContent = assignment.name;

        // Create the assignment type cell
        const typeCell = document.createElement("td");
        typeCell.textContent = assignment.type;

        // Create the points cell
        const pointsCell = document.createElement("td");
        pointsCell.textContent =
            assignment.earned + " / " + assignment.possible;

        // Create the percentage cell
        const gradeCell = document.createElement("td");
        gradeCell.textContent = percentage.toFixed(1) + "%";

        // Create a remove button
        const actionCell = document.createElement("td");
        const removeButton = document.createElement("button");

        removeButton.textContent = "Remove";
        removeButton.className = "remove-button";

        removeButton.addEventListener("click", function() {
            removeAssignment(index);
        });

        actionCell.appendChild(removeButton);

        // Add all cells to the row
        row.appendChild(nameCell);
        row.appendChild(typeCell);
        row.appendChild(pointsCell);
        row.appendChild(gradeCell);
        row.appendChild(actionCell);

        // Add the row to the assignment table
        assignmentList.appendChild(row);
    });

    updateOverallGrade();

    // Clear the previous prediction when assignments change
    finalResult.textContent =
        "Your required final exam grade will appear here.";
}


// Add a new assignment to the array
function addAssignment(event) {
    event.preventDefault();

    const name = document.getElementById("assignment-name").value.trim();
    const type = document.getElementById("assignment-type").value;
    const earned = Number(document.getElementById("points-earned").value);
    const possible = Number(document.getElementById("points-possible").value);

    // Validate the user's input
    if (name === "") {
        assignmentMessage.textContent =
            "Please enter an assignment name.";
        return;
    }

    if (earned < 0 || possible <= 0 || earned > possible) {
        assignmentMessage.textContent =
            "Please enter valid points. Earned points cannot exceed possible points.";
        return;
    }

    // Create an assignment object
    const assignment = {
        name: name,
        type: type,
        earned: earned,
        possible: possible
    };

    // Add the object to the array
    assignments.push(assignment);

    assignmentMessage.textContent = "";

    // Update the website and clear the form
    displayAssignments();
    assignmentForm.reset();
}


// Remove an assignment from the array
function removeAssignment(index) {
    assignments.splice(index, 1);
    displayAssignments();
}


// Reset the entire calculator
function resetCalculator() {
    assignments = [];

    assignmentForm.reset();
    finalForm.reset();

    assignmentMessage.textContent = "";

    displayAssignments();
}


// Calculate the required final exam percentage
function calculateRequiredGrade(current, desired, weight) {
    const finalWeight = weight / 100;

    return (
        desired - current * (1 - finalWeight)
    ) / finalWeight;
}


// Display the required final exam grade
function predictFinalGrade(event) {
    event.preventDefault();

    if (assignments.length === 0) {
        finalResult.textContent =
            "Please add at least one assignment first.";
        return;
    }

    const desired = Number(
        document.getElementById("desired-grade").value
    );

    const weight = Number(
        document.getElementById("final-weight").value
    );

    if (desired < 0 || desired > 100 || weight <= 0 || weight > 100) {
        finalResult.textContent =
            "Please enter a valid desired grade and final exam weight.";
        return;
    }

    const totals = calculateTotals();

    const current = calculatePercentage(
        totals.earned,
        totals.possible
    );

    const required = calculateRequiredGrade(
        current,
        desired,
        weight
    );

    // Display different messages depending on the result
    if (required > 100) {
        finalResult.textContent =
            "You would need " + required.toFixed(1) +
            "% on your final. Your desired grade is not achievable without extra credit.";

    } else if (required <= 0) {
        finalResult.textContent =
            "You have already secured your desired grade, even with a 0% on the final.";

    } else {
        finalResult.textContent =
            "You need at least " + required.toFixed(1) +
            "% on your final exam to finish with a " +
            desired + "% overall grade.";
    }
}


// Event listeners for user interaction
assignmentForm.addEventListener("submit", addAssignment);
resetButton.addEventListener("click", resetCalculator);
finalForm.addEventListener("submit", predictFinalGrade);


// Initialize the calculator when the website loads
displayAssignments();