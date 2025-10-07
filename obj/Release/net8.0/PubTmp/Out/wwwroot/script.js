// Azure Search Configuration
const serviceName = "eberlefl25mis521";
const dnsSuffix = "search.windows.net";
const indexName = "realestate-us-sample-index";
const apiKey = "dtvktGEXpCOm5yDDbzkhXrnoyrl7j3xnrb73NJvD6rAzSeAgS993";
const apiVersion = "2024-11-01-preview";

// WARNING
// For demonstration purposes only, do not use in a production environment. For simplicity, this is a single HTML page that has the query key to the search service.
// CORS (*) must be enabled in the index before using the demo app. API key authentication must be enabled in the search service.

// Initialize and connect to your search service
var automagic = new AzSearch.Automagic({ index: indexName, queryKey: apiKey, service: serviceName, dnsSuffix: dnsSuffix });

const resultTemplate = `<div class="col-xs-12 col-sm-3 col-md-3 result_img" >
        <img class="img-responsive result_img" src={{thumbnail}} alt="image not found" />
    </div><div class="col-xs-12 col-sm-9 col-md-9"><h4>{{city}}</h4><div class="resultDescription">{{{description}}}</div></div>`;

// add a results view using the template defined above
automagic.addResults("results", { count: true }, resultTemplate);

// Adds a pager control << 1 2 3 ... >>
automagic.addPager("pager");

// Set some processors to format results for display
var suggestionsProcessor = function (results) {
    return results.map(function (result) {
        result.searchText = result["@search.text"];
        return result;
    });
};

automagic.store.setSuggestionsProcessor(suggestionsProcessor);

var suggestionsTemplate = `
        <p> {{number}} {{street}} {{city}} {{region}} {{countryCode}} </p> {{{searchText}}}`;

// Add a search box that uses suggester "sg", grabbing some additional fields to display during suggestions. Use the template defined above
automagic.addSearchBox("searchBox",
    {
        highlightPreTag: "<b>",
        highlightPostTag: "</b>",
        suggesterName: "sg",
        select: "number,street,city,region,countryCode"
    },
    "",
    suggestionsTemplate);

// Show current time function
document.getElementById('timeButton').addEventListener('click', function() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const currentTime = `${hours}:${minutes}`;
    
    $('#time').html(`<p>Current Time: ${currentTime}</p>`).dialog({
        title: 'Current Time',
        width: 300,
        height: 150,
        resizable: false,
        modal: true,
        buttons: {
            Ok: function() {
                $(this).dialog('close');
            }
        }
    });
});

// Initial search trigger
setTimeout(() => {
    const searchInput = document.querySelector('#searchBox input[type="text"]');
    if (searchInput) {
        // Trigger a search for "house" to populate results on load
        searchInput.value = 'house';
        searchInput.dispatchEvent(new Event('input', { bubbles: true }));
        searchInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', keyCode: 13, bubbles: true }));
        searchInput.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', keyCode: 13, bubbles: true }));
        
        // Clear the search input value immediately after triggering the search
        setTimeout(() => {
            searchInput.value = '';
            searchInput.dispatchEvent(new Event('input', { bubbles: true }));
        }, 100);
    }
}, 500);

// Loading message logic
automagic.store.subscribe(state => {
    const loadingMessage = document.getElementById('loadingMessage');
    if (loadingMessage) {
        if (state.results.isFetching) {
            loadingMessage.style.display = 'block';
        } else {
            if (state.results.results && state.results.results.length > 0) {
                loadingMessage.style.display = 'none';
            } else {
                loadingMessage.style.display = 'block';
                loadingMessage.innerHTML = '<p>No homes found. Try a different search!</p>';
            }
        }
    }
});