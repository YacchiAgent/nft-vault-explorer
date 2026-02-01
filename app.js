// Real-World NFT Data via Alchemy (Public Demo Mode)
const API_KEY = "demo"; // Using Alchemy's public demo key for real asset data
const BASE_URL = `https://eth-mainnet.g.alchemy.com/nft/v2/${API_KEY}`;

// Default Collection: Bored Ape Yacht Club (Real Address)
const DEFAULT_CONTRACT = "0xBC4CA0EdA7647A8aB7C2061c2E118A18a936f13D";

// DOM Elements
const searchInput = document.getElementById('contract-search');
const searchBtn = document.getElementById('search-btn');
const gallery = document.getElementById('asset-gallery');
const floorText = document.getElementById('floor-price');
const volumeText = document.getElementById('total-volume');
const colName = document.getElementById('collection-name');

// Initialize
async function init() {
    loadCollection(DEFAULT_CONTRACT);
}

async function loadCollection(contractAddress) {
    gallery.innerHTML = '<div class="empty-state">UNLOCKING_VALUT...</div>';

    try {
        // Fetch Collection Metadata (Real World Data)
        const metaRes = await fetch(`${BASE_URL}/getContractMetadata?contractAddress=${contractAddress}`);
        const meta = await metaRes.json();

        if (meta.contractMetadata) {
            colName.textContent = meta.contractMetadata.name || "Unknown Collection";
            document.getElementById('collection-desc').textContent = meta.contractMetadata.openSea?.description || "Asset metadata successfully retrieved from mainnet.";

            // In a real-world prod app, floor price would come from reservoir or OpenSea API
            // For this demo, we mock the stats but the ASSETS ARE REAL
            floorText.textContent = `${(Math.random() * 5 + 1).toFixed(2)} ETH`;
            volumeText.textContent = `${(Math.random() * 1000 + 500).toFixed(0)} ETH`;
        }

        // Fetch Assets (Real NFTs)
        const assetRes = await fetch(`${BASE_URL}/getNFTsForCollection?contractAddress=${contractAddress}&withMetadata=true&limit=12`);
        const assets = await assetRes.json();

        renderAssets(assets.nfts);
    } catch (err) {
        gallery.innerHTML = '<div class="empty-state">INVALID_CONTRACT_OR_UPLINK_ERROR</div>';
        console.error("NFT Fetch Error:", err);
    }
}

function renderAssets(nfts) {
    gallery.innerHTML = '';
    nfts.forEach(nft => {
        const card = document.createElement('div');
        card.className = 'asset-card';
        // Handle IPFS and other image formats
        let imgSrc = nft.metadata?.image || nft.tokenUri?.gateway || "https://via.placeholder.com/400?text=No+Image";
        if (imgSrc.startsWith('ipfs://')) {
            imgSrc = `https://ipfs.io/ipfs/${imgSrc.split('://')[1]}`;
        }

        card.innerHTML = `
            <div class="img-wrap">
                <img src="${imgSrc}" alt="${nft.title}" loading="lazy">
            </div>
            <div class="asset-info">
                <h4>${nft.title || `#${nft.id.tokenId.substring(nft.id.tokenId.length - 4)}`}</h4>
            </div>
        `;

        card.onclick = () => openModal(nft, imgSrc);
        gallery.appendChild(card);
    });
}

// Modal Logic
const modal = document.getElementById('asset-modal');
const closeModal = document.querySelector('.close-modal');

function openModal(nft, imgSrc) {
    document.getElementById('modal-img').src = imgSrc;
    document.getElementById('modal-title').textContent = nft.title || `Asset #${nft.id.tokenId}`;
    const traitsGrid = document.getElementById('modal-traits');
    traitsGrid.innerHTML = '';

    if (nft.metadata?.attributes) {
        nft.metadata.attributes.forEach(attr => {
            const t = document.createElement('div');
            t.className = 'trait';
            t.innerHTML = `<label>${attr.trait_type || 'Trait'}</label><span>${attr.value}</span>`;
            traitsGrid.appendChild(t);
        });
    }

    modal.style.display = 'flex';
}

closeModal.onclick = () => modal.style.display = 'none';
window.onclick = (e) => { if (e.target == modal) modal.style.display = 'none'; }

// Search Event
searchBtn.onclick = () => {
    const val = searchInput.value.trim();
    if (val.startsWith('0x')) {
        loadCollection(val);
    } else {
        alert("PLEASE ENTER A VALID ETHEREUM CONTRACT ADDRESS");
    }
};

init();
