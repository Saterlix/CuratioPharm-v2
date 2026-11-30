import GeographyMap from '../components/GeographyMap';

export default function DeliveryMap({ selectedCity, onSelectCity }) {
    return <GeographyMap selectedCity={selectedCity} onSelectCity={onSelectCity} purpose="delivery" />;
}
