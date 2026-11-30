import { publicAsset } from '../utils/publicAsset.js';
import { Component } from 'react';

export default class RouteBoundary extends Component {
    state = { failed: false };
    static getDerivedStateFromError() { return { failed: true }; }
    render() {
        if (!this.state.failed) return this.props.children;
        return <main className="route-loading route-error"><div><span>CuratioPharm</span><h1>Не удалось открыть страницу</h1><p>Возможно, сайт обновился или прервалось соединение. Обновите страницу, чтобы продолжить.</p><button type="button" onClick={() => window.location.reload()}>Обновить страницу</button><a href={publicAsset('/')}>На главную</a></div></main>;
    }
}
