// Global variables
let matrixA = [];
let matrixB = [];
let rowsA = 3;
let colsA = 3;
let rowsB = 3;
let colsB = 3;

// Initialize the calculator
document.addEventListener('DOMContentLoaded', function() {
    generateMatrices();
});

// Generate matrix input fields
function generateMatrices() {
    rowsA = parseInt(document.getElementById('rows1').value);
    colsA = parseInt(document.getElementById('cols1').value);
    rowsB = parseInt(document.getElementById('rows2').value);
    colsB = parseInt(document.getElementById('cols2').value);
    
    generateMatrixInput('matrixA', rowsA, colsA);
    generateMatrixInput('matrixB', rowsB, colsB);
}

// Create input fields for matrix
function generateMatrixInput(containerId, rows, cols) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    container.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            const input = document.createElement('input');
            input.type = 'number';
            input.step = 'any';
            input.value = '0';
            input.dataset.row = i;
            input.dataset.col = j;
            container.appendChild(input);
        }
    }
}

// Get matrix values from input fields
function getMatrixValues(containerId) {
    const container = document.getElementById(containerId);
    const inputs = container.querySelectorAll('input');
    const rows = parseInt(container.parentElement.querySelector('h3').textContent.includes('A') ? 
                         document.getElementById('rows1').value : 
                         document.getElementById('rows2').value);
    const cols = parseInt(container.parentElement.querySelector('h3').textContent.includes('A') ? 
                         document.getElementById('cols1').value : 
                         document.getElementById('cols2').value);
    
    let matrix = [];
    let index = 0;
    
    for (let i = 0; i < rows; i++) {
        matrix[i] = [];
        for (let j = 0; j < cols; j++) {
            matrix[i][j] = parseFloat(inputs[index].value) || 0;
            index++;
        }
    }
    
    return matrix;
}

// Fill matrix with random values
function fillRandom(matrixId) {
    const container = document.getElementById(`matrix${matrixId}`);
    const inputs = container.querySelectorAll('input');
    
    inputs.forEach(input => {
        input.value = Math.floor(Math.random() * 21) - 10; // -10 to 10
    });
}

// Clear matrix values
function clearMatrix(matrixId) {
    const container = document.getElementById(`matrix${matrixId}`);
    const inputs = container.querySelectorAll('input');
    
    inputs.forEach(input => {
        input.value = '0';
    });
}

// Clear all
function clearAll() {
    clearMatrix('A');
    clearMatrix('B');
    document.getElementById('resultContent').innerHTML = '';
}

// Matrix operations
function performOperation(operation) {
    const matrixA = getMatrixValues('matrixA');
    const matrixB = getMatrixValues('matrixB');
    let result = null;
    let operationName = '';
    
    try {
        switch (operation) {
            case 'add':
                if (matrixA.length !== matrixB.length || matrixA[0].length !== matrixB[0].length) {
                    throw new Error('Ukuran matriks tidak sama untuk penjumlahan');
                }
                result = addMatrices(matrixA, matrixB);
                operationName = 'Penjumlahan A + B';
                break;
                
            case 'subtract':
                if (matrixA.length !== matrixB.length || matrixA[0].length !== matrixB[0].length) {
                    throw new Error('Ukuran matriks tidak sama untuk pengurangan');
                }
                result = subtractMatrices(matrixA, matrixB);
                operationName = 'Pengurangan A - B';
                break;
                
            case 'multiply':
                if (matrixA[0].length !== matrixB.length) {
                    throw new Error('Jumlah kolom A harus sama dengan jumlah baris B untuk perkalian');
                }
                result = multiplyMatrices(matrixA, matrixB);
                operationName = 'Perkalian A × B';
                break;
                
            case 'transposeA':
                result = transposeMatrix(matrixA);
                operationName = 'Transpose A';
                break;
                
            case 'transposeB':
                result = transposeMatrix(matrixB);
                operationName = 'Transpose B';
                break;
                
            case 'determinantA':
                if (matrixA.length !== matrixA[0].length) {
                    throw new Error('Matriks A harus persegi untuk menghitung determinan');
                }
                {
                    const detA = determinant(matrixA);
                    displayResult(null, `Determinan A = ${detA.toFixed(4)}`, operationName);
                }
                return;
                
            case 'determinantB':
                if (matrixB.length !== matrixB[0].length) {
                    throw new Error('Matriks B harus persegi untuk menghitung determinan');
                }
                {
                    const detB = determinant(matrixB);
                    displayResult(null, `Determinan B = ${detB.toFixed(4)}`, operationName);
                }
                return;
                
            case 'inverseA':
                if (matrixA.length !== matrixA[0].length) {
                    throw new Error('Matriks A harus persegi untuk menghitung invers');
                }
                {
                    const detA = determinant(matrixA);
                    if (Math.abs(detA) < 1e-10) {
                        throw new Error('Determinan A = 0, matriks tidak memiliki invers');
                    }
                    result = inverseMatrix(matrixA);
                    operationName = 'Invers A';
                }
                break;
                
            case 'inverseB':
                if (matrixB.length !== matrixB[0].length) {
                    throw new Error('Matriks B harus persegi untuk menghitung invers');
                }
                {
                    const detB = determinant(matrixB);
                    if (Math.abs(detB) < 1e-10) {
                        throw new Error('Determinan B = 0, matriks tidak memiliki invers');
                    }
                    result = inverseMatrix(matrixB);
                    operationName = 'Invers B';
                }
                break;
                
            case 'divide':
                if (matrixB.length !== matrixB[0].length) {
                    throw new Error('Matriks B harus persegi untuk pembagian');
                }
                {
                    const detB = determinant(matrixB);
                    if (Math.abs(detB) < 1e-10) {
                        throw new Error('Determinan B = 0, matriks tidak memiliki invers');
                    }
                    const invB = inverseMatrix(matrixB);
                    if (matrixA[0].length !== invB.length) {
                        throw new Error('Jumlah kolom A harus sama dengan jumlah baris B⁻¹');
                    }
                    result = multiplyMatrices(matrixA, invB);
                    operationName = 'A ÷ B (A × B⁻¹)';
                }
                break;
                
            case 'elementwiseMultiply':
                if (matrixA.length !== matrixB.length || matrixA[0].length !== matrixB[0].length) {
                    throw new Error('Ukuran matriks harus sama untuk perkalian elemen');
                }
                result = elementwiseMultiply(matrixA, matrixB);
                operationName = 'Perkalian Elemen A ⊙ B';
                break;
                
            case 'elementwiseDivide':
                if (matrixA.length !== matrixB.length || matrixA[0].length !== matrixB[0].length) {
                    throw new Error('Ukuran matriks harus sama untuk pembagian elemen');
                }
                result = elementwiseDivide(matrixA, matrixB);
                operationName = 'Pembagian Elemen A ⊘ B';
                break;
                
            case 'solveAX':
                if (matrixA.length !== matrixA[0].length) {
                    throw new Error('Matriks A harus persegi untuk sistem persamaan');
                }
                if (matrixA.length !== matrixB.length) {
                    throw new Error('Jumlah baris A harus sama dengan jumlah baris B');
                }
                {
                    const detA = determinant(matrixA);
                    if (Math.abs(detA) < 1e-10) {
                        throw new Error('Determinan A = 0, sistem tidak memiliki solusi unik');
                    }
                    const invA = inverseMatrix(matrixA);
                    result = multiplyMatrices(invA, matrixB);
                    operationName = 'Solusi AX = B';
                }
                break;
                
            case 'solveXB':
                if (matrixB.length !== matrixB[0].length) {
                    throw new Error('Matriks B harus persegi untuk sistem persamaan');
                }
                if (matrixA[0].length !== matrixB[0].length) {
                    throw new Error('Jumlah kolom A harus sama dengan jumlah kolom B');
                }
                {
                    const detB = determinant(matrixB);
                    if (Math.abs(detB) < 1e-10) {
                        throw new Error('Determinan B = 0, sistem tidak memiliki solusi unik');
                    }
                    const invB = inverseMatrix(matrixB);
                    result = multiplyMatrices(matrixA, invB);
                    operationName = 'Solusi XA = B';
                }
                break;
        }
        
        if (result !== null) {
            displayResult(result, null, operationName);
        }
        
    } catch (error) {
        displayError(error.message);
    }
}

// Matrix addition
function addMatrices(a, b) {
    const result = [];
    for (let i = 0; i < a.length; i++) {
        result[i] = [];
        for (let j = 0; j < a[0].length; j++) {
            result[i][j] = a[i][j] + b[i][j];
        }
    }
    return result;
}

// Matrix subtraction
function subtractMatrices(a, b) {
    const result = [];
    for (let i = 0; i < a.length; i++) {
        result[i] = [];
        for (let j = 0; j < a[0].length; j++) {
            result[i][j] = a[i][j] - b[i][j];
        }
    }
    return result;
}

// Matrix multiplication
function multiplyMatrices(a, b) {
    const result = [];
    for (let i = 0; i < a.length; i++) {
        result[i] = [];
        for (let j = 0; j < b[0].length; j++) {
            let sum = 0;
            for (let k = 0; k < a[0].length; k++) {
                sum += a[i][k] * b[k][j];
            }
            result[i][j] = sum;
        }
    }
    return result;
}

// Matrix transpose
function transposeMatrix(matrix) {
    const result = [];
    for (let i = 0; i < matrix[0].length; i++) {
        result[i] = [];
        for (let j = 0; j < matrix.length; j++) {
            result[i][j] = matrix[j][i];
        }
    }
    return result;
}

// Determinant calculation
function determinant(matrix) {
    const n = matrix.length;
    
    if (n === 1) return matrix[0][0];
    if (n === 2) return matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];
    
    let det = 0;
    for (let i = 0; i < n; i++) {
        det += Math.pow(-1, i) * matrix[0][i] * determinant(getMinor(matrix, 0, i));
    }
    return det;
}

// Get minor matrix
function getMinor(matrix, row, col) {
    const result = [];
    for (let i = 0; i < matrix.length; i++) {
        if (i === row) continue;
        const newRow = [];
        for (let j = 0; j < matrix[0].length; j++) {
            if (j === col) continue;
            newRow.push(matrix[i][j]);
        }
        result.push(newRow);
    }
    return result;
}

// Matrix inverse
function inverseMatrix(matrix) {
    const det = determinant(matrix);
    if (Math.abs(det) < 1e-10) {
        throw new Error('Matriks singular, tidak memiliki invers');
    }
    
    const n = matrix.length;
    const adjugate = [];
    
    for (let i = 0; i < n; i++) {
        adjugate[i] = [];
        for (let j = 0; j < n; j++) {
            adjugate[i][j] = Math.pow(-1, i + j) * determinant(getMinor(matrix, j, i));
        }
    }
    
    const result = [];
    for (let i = 0; i < n; i++) {
        result[i] = [];
        for (let j = 0; j < n; j++) {
            result[i][j] = adjugate[i][j] / det;
        }
    }
    
    return result;
}

// Display result
function displayResult(matrix, text, operationName) {
    const resultContent = document.getElementById('resultContent');
    let html = `<h4>${operationName}</h4>`;
    
    if (matrix) {
        html += '<div class="result-matrix" style="grid-template-columns: repeat(' + matrix[0].length + ', 1fr);">';
        for (let i = 0; i < matrix.length; i++) {
            for (let j = 0; j < matrix[0].length; j++) {
                const value = Math.abs(matrix[i][j]) < 0.0001 ? 0 : matrix[i][j];
                html += `<input type="text" value="${value.toFixed(4)}" readonly>`;
            }
        }
        html += '</div>';
    } else if (text) {
        html += `<div class="result-text">${text}</div>`;
    }
    
    resultContent.innerHTML = html;
}

// Display error
function displayError(message) {
    const resultContent = document.getElementById('resultContent');
    resultContent.innerHTML = `<div class="result-text error">${message}</div>`;
}

// Format matrix for display
function formatMatrix(matrix) {
    return matrix.map(row => row.map(val => Math.abs(val) < 0.0001 ? 0 : val.toFixed(4)).join(' ')).join('\n');
}
