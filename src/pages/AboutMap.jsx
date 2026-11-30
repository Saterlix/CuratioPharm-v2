import GeographyMap from '../components/GeographyMap';

export default function AboutMap({ selectedCity, onSelectCity }) {
    return <GeographyMap selectedCity={selectedCity} onSelectCity={onSelectCity} purpose="company" />;
}
