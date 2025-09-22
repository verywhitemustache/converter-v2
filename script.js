// поиск в документы всех форм, для дальнейшее заполнения
let ammountFrom = document.getElementById('ammountFrom');
let ammountTo = document.getElementById('ammountTo');
let listFrom = document.getElementById('listFrom');
let listTo = document.getElementById('listTo');

// Делаем запрос в первую очередь для получения котировок, а так же сокращенных названий валют.
// Сокращенные названия можно получить из следующей апи, которая будет ниже,
// но т.к. это просто надстройка над предыдущей версии, не стал все переписывать
async function makeRequest(from) {
    const params = new URLSearchParams({
        source: `${from}`
    });
    const response = await fetch(`https://v1.apiplugin.io/v1/currency/jiwJyoGp/rates?${params}`);

    if (!response.ok) {
        return alert((`Ошибка запроса, статус ошибки: ${response.status}`));
    };
    const data = await response.json();

    return data;
};

// Делаем запрос для получения полного названия валюты. Из этой апи можно так же получить флаги стран,
// изначально так и хотел сделать, но как выяснил, что браузеры ограничиваю возможности тега <option>, на котором все завязано.
// В следующей версии переделаю выпадающий список и сделаю с флагами, что бы обменник был проще в работе.
async function getCurrancyName(currency) {

    // При добавлении проверки статуса запроса, на некторые валюты? функция выдавала ошибки,
    // т.к. есть рассхождения в количестве выдываемых валют между двумя апишками
    const response = await fetch(`https://restcountries.com/v3.1/currency/${currency}`);
    const data = await response.json();

    return data;
};

// вызываю функцию с параметром usd, как дефолтное. Вызов для заполнения выпадющего списка.
makeRequest('USD').then((data) => {
    // Функция возвращает обьект {валюта: котировка}, следоватьльно ключ можно использовать для заполения короткого
    // наименования валюты
    let currencies = Object.keys(data.rates);

    // проходим циклом по всем полученным значениям, для создания выпадающего списка
    for (let i = 0; i < currencies.length; i++) {
        // создаем элементы <option>. Их два т.к. в дальнейшем не получилось один и тот же элемент вставить в два разных
        // select-а, не очень понял почему. Такое оощущение, что при второй вставке на строке 59, он перезаписывался.
        let newOption = document.createElement('option');
        let secondOption = document.createElement('option');

        // вызваем воторую ассинхронную функция для получения полного названия валюты
        getCurrancyName(currencies[i]).then((currancies) => {

            let currenciesName = currancies[0].currencies[`${currencies[i]}`].name

            // присваиваем все полученные значения созданным элементам <option>
            newOption.innerHTML = currencies[i] + ' ' + currenciesName;
            newOption.value = currencies[i];
            secondOption.innerHTML = currencies[i] + ' ' + currenciesName;
            secondOption.value = currencies[i];

            // вставляем созданные элементы в документ в теги <select>
            listFrom.appendChild(newOption);
            listTo.appendChild(secondOption);
        });
    };
});



// listFrom.addEventListener('input', () => {
//     makeRequest(from.value);
// });

// добавляем обработчик события на поле выбора валюты, что бы при новом изменении, старые значения в полях ввода суммы обнулялись
listFrom.addEventListener('change', () => {
    ammountFrom.value = '';
    ammountTo.value = '';
});

// добавляем обработчик события на поле выбора валюты, что бы при новом изменении, старые значения в полях ввода суммы обнулялись
listTo.addEventListener('change', () => {
    ammountFrom.value = '';
    ammountTo.value = '';
});

// Обработчик событий на полее ввода суммы вылюты которую мы меняем,
// при каждом изменении значения меняется значение другого поля валюты на которую мы меняем
ammountFrom.oninput = () => {
    let valueTo = listTo.value;

    makeRequest(listFrom.value).then((res) => {
        ammountTo.value = res.rates[valueTo] * ammountFrom.value;
    });
};

// Такой же процес, как и выше. Но для обратного обмена валюты
ammountTo.oninput = () => {
    let valueTo = listTo.value;

    makeRequest(listFrom.value).then((res) => {
        ammountFrom.value = ammountTo.value / res.rates[valueTo];
    });

};













































