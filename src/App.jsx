import NarrationButton from "./NarrationButton.jsx";
import { ActivityNav, ExplorerMenu, PhoneSheet, usePhoneLayout, useShortQuizLayout, useTabletToolbar } from "./PhoneLayout.jsx";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Map as MapLibreMap, Marker as MapLibreMarker, setWorkerUrl } from "maplibre-gl";
import mapWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import {
  ArrowClockwise,
  ArrowRight,
  Compass,
  GlobeHemisphereWest,
  House,
  MapPin,
  Minus,
  Plus,
  Sparkle,
  SpeakerHigh,
  SpeakerSlash,
  Star,
  Flag,
  PaintBrush,
  Palette,
  MusicNotes,
  CaretLeft,
  X,
} from "@phosphor-icons/react";
import "maplibre-gl/dist/maplibre-gl.css";
import { explorationPoints as capitalPoints, countryByCode, loadCountryGeoJson, regionBounds, explorationRoster as roster } from "./data.js";
import {focusMapCountry,focusMapTerritory,nearestWorldBounds} from "./map-geometry.js";
import {canAnswerQuiz,quizOptionResult} from './quiz-answer-state.js';
import {countryHighlightLayers,updateCountryHighlight,territoryHighlightLayers,updateTerritoryHighlight} from './map-highlight.js';
import {territoryByKey} from './map-territories.js';
import {createQuizAdvance} from './quiz-advance.js';
import FlagStudio from "./FlagStudio.jsx";
import SongStage from "./SongStage.jsx";
import {browserStorage,readStudioDraft,saveStudioDraft} from "./studio-drafts.js";
import {readArtGallery,artworkDraft,galleryChangeEvent,deleteCustomCountry} from "./art-gallery.js";
import CountryCollection from "./CountryCollection.jsx";
import FlagWavePreview from "./FlagWavePreview.jsx";
import {searchCountryMatches} from "./country-search.js";
import PostcardPreview,{PostcardViewer} from './PostcardPreview.jsx';
import { Welcome } from "./Welcome.jsx";
import { useInstall } from "./install.js";
import {quizSizes,readExplorerSettings,saveExplorerSettings} from './explorer-settings.js';
import {launchExplorerSettings} from './explorer-launch.js';
import {mapFailureKind} from './map-failure.js';
import {createQuizSound,quizRewardText} from './quiz-reward.js';
import CountrySearch from "./CountrySearch.jsx";
import CountryCardFace from "./CountryCardFace.jsx";
import CountryAnthemBar from "./CountryAnthemBar.jsx";
import CapitalQuizAnswers from "./CapitalQuizAnswers.jsx";
import FlagGridQuizAnswers from "./FlagGridQuizAnswers.jsx";
import { readProgress, addProgress, quizPool, progressKey } from "./progress.js";
import { adjacentStoryIndex, learningData } from "./learning-data.js";
import {populationSourceUrl} from './population.js';
import {parseAppRoute,routePathFor,languageRoutePath,routeSeoMeta} from './app-routes.js';
import {generatedLocationOptions, capitalName, capitalRole, showCountryFlag, quizQuestionText, quizMapFrame, wrongCapitalHint} from "./quiz-data.js";
import {antarcticSymbols} from './polar-data.js';
import {sessionOrder, makeRound, readReview, replayRound, updateReview, writeReview} from './quiz-round.js';
import QuizPostcard from './QuizPostcard.jsx';
import {priorityCountryCodes} from './priority-countries.js';
import {assetUrl} from './asset-url.js';

// Bundle the worker and its imports rather than resolving a missing sibling
// module beside the hashed production application bundle.
setWorkerUrl(mapWorkerUrl);

const copy = {
  ko: {
    appName: "꼬마 세계 탐험대", subtitle: "지도를 누르면 여행이 시작돼요", map: "세계 지도", world: "세계", trip: "탐험 중", arrival: "유럽에 도착했어요!", today: "오늘의 탐험", progress: "탐험 도장", countryHint: "지도의 나라를 눌러 살펴보세요", capital: "수도", population: "인구 · 2025년 추정", moreFacts: "어린이 세계 상식", landmark: "여기서 만날 수 있어요", discover: "수도 찾기 퀴즈", quiz: "수도 퀴즈", start: "퀴즈 시작", next: "다음 탐험지", retry: "한 번 더 해볼까요?", correct: "정답이에요! 멋진 탐험가네요!", wrong: "앗, 다시 찾아봐요!", questionMap: "수도를 지도에서 찾아볼까요?", questionWord: "의 수도는 어디일까요?", choose: "정답을 골라보세요", search: "나라 이름을 찾아보세요", searchPlaceholder: "나라 이름 검색", pictureSoon: "나라별 그림이 하나씩 찾아와요!", capitalPin: "수도 위치", hold: "꾹 눌러 나라를 발견해요", zoom: "확대", zoomOut: "축소", reset: "세계 보기", showing: "나라", postcard: "여행 엽서", region: "지역", score: "맞힌 문제", ready: "준비됐어요", explore: "지도 탐험", allCountries: "나라 목록", english: "영어", korean: "한글", selected: "선택한 곳", lookFor: "지도에서 찾아보세요", exit: "지도 탐험으로", continue: "계속 탐험하기", journey: "오늘의 세계 여행", worldTrip: "어디로 떠나볼까요?", speak: "이름 듣기", plane: "하늘을 나는 여행 비행기", mark: "탐험 도장", mapOnly: "이 나라의 수도 핀은 다음 지도 업데이트에서 추가돼요.", mapLoading: "세계를 펼치고 있어요…", mapError: "지도를 불러오지 못했어요. 다시 열어 주세요.", visited: "새로운 나라를 발견했어요!", language: "언어", all: "전체",
  },
  en: {
    exit: "Back to map", continue: "Keep exploring", journey: "Today’s world journey", worldTrip: "Where shall we go?", plane: "A plane flying around the world", appName: "Little World Explorers", subtitle: "Tap the map to begin your journey", map: "World map", world: "World", trip: "Exploring", arrival: "You've arrived in Europe!", today: "Today's adventure", progress: "Explorer stamps", countryHint: "Tap a country on the map to explore", capital: "Capital", population: "Population · 2025 estimate", moreFacts: "World facts for kids", landmark: "A famous place to visit", discover: "Capital hunt", quiz: "Capital quiz", start: "Start quiz", next: "Next place", retry: "Try one more time?", correct: "That's right! What a great explorer!", wrong: "Not quite. Have another look!", questionMap: "Can you find the capital on the map?", questionWord: "What is the capital of", choose: "Choose the right answer", search: "Find a country", searchPlaceholder: "Search countries", pictureSoon: "A postcard for every country is on its way!", capitalPin: "Capital location", hold: "Press and hold to discover a country", zoom: "Zoom in", zoomOut: "Zoom out", reset: "See the world", showing: "countries", postcard: "Travel postcard", region: "Region", score: "Solved", ready: "Ready to explore", explore: "Explore map", allCountries: "Country list", english: "English", korean: "한국어", selected: "Selected place", lookFor: "Find it on the map", speak: "Hear the name", mark: "Explorer stamp", mapOnly: "A capital pin for this country is coming in a map update.", mapLoading: "Preparing your world map…", mapError: "The map could not be loaded. Please reopen the app.", visited: "You discovered a new country!", language: "Language", all: "All",
  },
};

const motionDuration = duration => window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : duration;

const regionNames = {
  ko: { Europe: "유럽", Asia: "아시아", Africa: "아프리카", Americas: "아메리카", Oceania: "오세아니아", Antarctica:'남극', World: "세계" },
  en: { Europe: "Europe", Asia: "Asia", Africa: "Africa", Americas: "Americas", Oceania: "Oceania", Antarctica:'Antarctica', World: "World" },
};

const continentItems = [
  { code: "World", label: { ko: "세계", en: "World" }, icon: "🌍" },
  { code: "Europe", label: { ko: "유럽", en: "Europe" }, icon: "✨" },
  { code: "Asia", label: { ko: "아시아", en: "Asia" }, icon: "🌸" },
  { code: "Africa", label: { ko: "아프리카", en: "Africa" }, icon: "🦒" },
  { code: "Americas", label: { ko: "아메리카", en: "Americas" }, icon: "🗽" },
  { code: "Oceania", label: { ko: "오세아니아", en: "Oceania" }, icon: "🐠" },
  { code: "Antarctica", label: { ko: "남극", en: "Antarctica" }, icon: "🐧" },
];

export const locationOptions = generatedLocationOptions;


function countryName(country, language) {
  if (!country) return "";
  return language === "ko" ? country.nameKo : country.name;
}

function MapView({ phone, language, selectedCode, selectedCountry, selectedTerritory, onSelect, onSelectTerritory, onAnswer, quizMode, quizStatus, quizChoices, textChoice, region, setRegion, focusRequest,onUnavailable,onOpenCards,onWordQuiz }) {
  const hostRef = useRef(null);
  const fitQuizRef=useRef(null);
  const mapRef = useRef(null);
  const capitalMarkerRef = useRef(null);
  const geometryRef = useRef(null);
  const focusedRequestRef = useRef(null);
  const optionMarkersRef = useRef([]);
  const selectedRef = useRef(selectedCode);
  const selectedTerritoryRef = useRef(selectedTerritory);
  const onSelectRef = useRef(onSelect);
  const onSelectTerritoryRef = useRef(onSelectTerritory);
  const onAnswerRef = useRef(onAnswer);
  const quizModeRef = useRef(quizMode);
  const holdTimerRef = useRef(null);
  const pressPointRef = useRef(null);
  const activePointersRef = useRef(new Set());
  const longPressRef = useRef(false);
  const ignoreClickUntilRef = useRef(0);
  const [ready, setReady] = useState(false);
  const [mapLoadError, setMapLoadError] = useState('');
  const [loadAttempt, setLoadAttempt] = useState(0);
  const t = copy[language];

  useEffect(()=>{
    const end=event=>{activePointersRef.current.delete(event.pointerId);window.clearTimeout(holdTimerRef.current);pressPointRef.current=null;};
    window.addEventListener("pointerup",end);window.addEventListener("pointercancel",end);
    return ()=>{window.removeEventListener("pointerup",end);window.removeEventListener("pointercancel",end);};
  },[]);
  useEffect(() => { selectedRef.current = selectedCode; }, [selectedCode]);
  useEffect(() => { selectedTerritoryRef.current = selectedTerritory; }, [selectedTerritory]);
  useEffect(() => { onSelectRef.current = onSelect; }, [onSelect]);
  useEffect(() => { onSelectTerritoryRef.current = onSelectTerritory; }, [onSelectTerritory]);
  useEffect(() => { onAnswerRef.current = onAnswer; }, [onAnswer]);
  useLayoutEffect(() => { quizModeRef.current = quizMode; }, [quizMode]);

  useEffect(() => {
    let disposed = false;
    let map = null;
    let loaded = false;
    let resizeObserver;
    focusedRequestRef.current = null;
    setReady(false);
    setMapLoadError('');
    const fail=error=>{if(disposed)return;window.clearTimeout(timeout);const kind=mapFailureKind(error);setMapLoadError(kind);onUnavailable?.(kind);};
    const timeout = window.setTimeout(() => { if (!disposed && !loaded) fail(); }, 20000);

    const initializeMap = async () => {
      try {
        const countryGeoJson = await loadCountryGeoJson();
        if (disposed || !hostRef.current) return;
        geometryRef.current = countryGeoJson;
        map = new MapLibreMap({
          container: hostRef.current,
          style: {
            version: 8,
            sources: { countries: { type: "geojson", data: countryGeoJson } },
            layers: [
              { id: "ocean", type: "background", paint: { "background-color": "#dff2f2" } },
              {
                id: "country-fill",
                type: "fill",
                source: "countries",
                paint: {
                  "fill-color": ["match", ["get", "region"], "Europe", "#c9e9d1", "Asia", "#f0d8bd", "Africa", "#f6e6ab", "Americas", "#c6e3eb", "Oceania", "#ddd2ed", "#e0e8cf"],
                  "fill-opacity": 0.96,
                },
              },
              ...countryHighlightLayers(selectedRef.current,quizModeRef.current),
              ...territoryHighlightLayers(selectedTerritoryRef.current?.key,quizModeRef.current),
              { id: "country-line", type: "line", source: "countries", paint: { "line-color": "#fffaf0", "line-width": 1.05, "line-opacity": 0.94 } },
            ],
          },
          center: [10, 18],
          zoom: 0.95,
          minZoom: -1,
          maxZoom: 18,
          attributionControl: false,
          renderWorldCopies: true,
          maxPitch: 0,
          pitchWithRotate: false,
          dragRotate: false,
        });
        map.on("dragstart", () => {ignoreClickUntilRef.current = Infinity; window.clearTimeout(holdTimerRef.current);pressPointRef.current=null;});
        map.on("dragend", () => {ignoreClickUntilRef.current = Date.now()+350;});
        map.on("zoomstart", () => {ignoreClickUntilRef.current=Infinity;window.clearTimeout(holdTimerRef.current);pressPointRef.current=null;});
        map.on("zoomend", () => {ignoreClickUntilRef.current=Date.now()+350;});
        map.touchZoomRotate.disableRotation();
        map.dragRotate.disable();
        mapRef.current = map;
        resizeObserver = new ResizeObserver(() => map.resize());
        resizeObserver.observe(hostRef.current);

        map.on("load", () => {
          if (disposed) return;
          loaded = true;
          window.clearTimeout(timeout);
          setMapLoadError('');
          onUnavailable?.('');
          map.resize();
          map.fitBounds(regionBounds.World, { padding: 26, duration: 0, maxZoom: 1.4 });
          map.on("click", "country-fill", (event) => {
            if (longPressRef.current || quizModeRef.current || Date.now() < ignoreClickUntilRef.current) return;
            const feature = event.features?.find((item) => item.properties?.eligible);
            if (feature?.properties?.cca2) {
              onSelectRef.current(feature.properties.cca2, true);
              return;
            }
            const territory = event.features?.find((item) => item.properties?.territoryKey);
            if (territory?.properties?.territoryKey) {
              onSelectTerritoryRef.current?.(
                territory.properties.territoryKey,
                event.lngLat ? [event.lngLat.lng, event.lngLat.lat] : null
              );
            }
          });
          map.on("mouseenter", "country-fill", () => { map.getCanvas().style.cursor = quizModeRef.current?"grab":"pointer"; });
          map.on("mouseleave", "country-fill", () => { map.getCanvas().style.cursor = "grab"; });
          setReady(true);
        });

        map.on("error", (event) => {
          console.warn("Map rendering issue:", event.error?.message || event.error);
          if (!disposed && !loaded) fail(event.error);
        });
      } catch (error) {
        if (!disposed) {
          console.error("World map could not be initialized:", error);
          fail(error);
        }
      }
    };

    initializeMap();
    return () => {
      disposed = true;
      window.clearTimeout(timeout);
      window.clearTimeout(holdTimerRef.current);
      resizeObserver?.disconnect();
      capitalMarkerRef.current?.remove();
      optionMarkersRef.current.forEach((marker) => marker.remove());
      map?.remove();
      if (mapRef.current === map) mapRef.current = null;
    };
  }, [loadAttempt,onUnavailable]);

  useLayoutEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || !map.getLayer("country-fill")) return;
    updateCountryHighlight(map,selectedCode,quizMode && !['true-flag','story','continent'].includes(quizChoices?.type));
    updateTerritoryHighlight(map,selectedTerritory?.key,quizMode);
    map.getCanvas().style.cursor='grab';
  }, [ready, selectedCode, selectedTerritory, quizMode, quizChoices?.type]);

  useEffect(() => {
    if (!ready) return;
    const map = mapRef.current;
    if (!map) return;
    capitalMarkerRef.current?.remove();
    capitalMarkerRef.current = null;
    const focusedMapChoice=optionMarkersRef.current.find(marker=>marker.getElement()===document.activeElement)?.getElement().dataset.quizOptionId;
    optionMarkersRef.current.forEach((marker) => marker.remove());
    optionMarkersRef.current = [];

    if (quizMode) {
      if (quizChoices?.options?.length && ['map','word','flag'].includes(quizChoices.type)) {
        const frame=quizMapFrame(quizChoices.options);
        quizChoices.options.forEach((option, index) => {
          const element = document.createElement("button");
          const result=quizOptionResult(quizStatus,textChoice,option);
          const outcome = result==='correct';
          element.type = "button";
          element.disabled=!canAnswerQuiz(quizStatus);
          element.dataset.quizOptionId=option.id;
          const wrong=result==='wrong';
          element.className = `quiz-map-pin ${outcome ? "is-correct" : ""} ${wrong ? "is-wrong" : ""}`;
          element.textContent = String.fromCharCode(65 + index);
          const label=document.createElement("span");label.className="quiz-city-label";label.textContent=language==='ko'?option.nameKo:option.name;element.append(label);
          if(wrong){const tip=document.createElement("span");tip.className="quiz-pin-tooltip";tip.textContent=wrongCapitalHint(option,language);tip.role="tooltip";element.append(tip);element.title=tip.textContent;}
          let downPoint=null,dragged=false;
          element.addEventListener("pointerdown",event=>{downPoint=[event.clientX,event.clientY];dragged=false;element.setPointerCapture(event.pointerId);});
          element.addEventListener("pointermove",event=>{if(downPoint&&Math.hypot(event.clientX-downPoint[0],event.clientY-downPoint[1])>8)dragged=true;});
          element.addEventListener("pointercancel",()=>{dragged=true;downPoint=null;});
          element.setAttribute("aria-label", `${String.fromCharCode(65 + index)}. ${language==='ko'?option.nameKo:option.name}`);
          element.addEventListener("click", (event) => {
            event.stopPropagation();
            if((event.detail===0||!dragged) && Date.now() >= ignoreClickUntilRef.current) onAnswerRef.current(option.id);
          });
          optionMarkersRef.current.push(new MapLibreMarker({ element, anchor: "center", subpixelPositioning: true }).setLngLat(frame.coordinates[index]).addTo(map));
          if(quizStatus==='wrong'&&focusedMapChoice===option.id)element.focus({preventScroll:true});
        });
      }
      return;
    }

    if (selectedTerritory) {
      const rawCoords = selectedTerritory.clickCoordinates || selectedTerritory.coordinates;
      if (!rawCoords) return;
      const wrappedCoords = nearestWorldBounds([rawCoords, rawCoords], map.getCenter().lng)[0];
      const tName = language === "ko" ? selectedTerritory.nameKo : selectedTerritory.nameEn;
      const tSub = language === "ko" ? selectedTerritory.kindKo : selectedTerritory.kindEn;
      const element = document.createElement("div");
      element.className = "capital-map-pin";
      element.setAttribute("aria-label", `${tName}, ${tSub}`);
      const bubble = document.createElement("span");
      bubble.className = "capital-map-dot";
      bubble.setAttribute("aria-hidden", "true");
      const label = document.createElement("span");
      label.className = "capital-map-label";
      const flag = document.createElement("img");
      flag.src = assetUrl(`/flags/${selectedCode.toLowerCase()}.svg`); flag.alt = ""; flag.draggable = false;
      const text = document.createElement("span"), name = document.createElement("strong"), sub = document.createElement("small");
      name.textContent = tName;
      sub.textContent = tSub;
      text.append(name, sub); label.append(flag, text);
      element.append(bubble, label);
      capitalMarkerRef.current = new MapLibreMarker({ element, anchor: "center", subpixelPositioning: true }).setLngLat(wrappedCoords).addTo(map);
      return;
    }

    const point = capitalPoints[selectedCode];
    if (!point?.coordinates) return;
    const element = document.createElement("div");
    element.className = "capital-map-pin";
    const pinRole=point.role?.[language]||capitalRole(selectedCountry,language),pinName=point.name?.[language]||capitalName(selectedCountry,language);
    element.setAttribute("aria-label", `${countryName(selectedCountry, language)}, ${pinRole}: ${pinName}`);
    const bubble = document.createElement("span");
    bubble.className = "capital-map-dot";
    bubble.setAttribute("aria-hidden", "true");
    const label = document.createElement("span");
    label.className = "capital-map-label";
    const flag=document.createElement("img");
    flag.src=assetUrl(`/flags/${selectedCode.toLowerCase()}.svg`);flag.alt="";flag.draggable=false;
    const text=document.createElement("span"),name=document.createElement("strong"),capital=document.createElement("small");
    name.textContent=countryName(selectedCountry,language);
    capital.textContent=`${pinRole} · ${pinName}`;
    text.append(name,capital);label.append(flag,text);
    element.append(bubble, label);
    capitalMarkerRef.current = new MapLibreMarker({ element, anchor: "center", subpixelPositioning: true }).setLngLat(point.coordinates).addTo(map);
  }, [ready, selectedCode, selectedCountry?.capital, selectedTerritory, language, quizMode, quizChoices, quizStatus, textChoice, t.capitalPin]);

  useEffect(() => {
    if (!ready || quizMode || !focusRequest || focusedRequestRef.current === focusRequest.requestId) return;
    const map = mapRef.current;
    if (!map || !geometryRef.current) return;
    const focused = focusRequest.territoryKey
      ? focusMapTerritory(map, geometryRef.current, territoryByKey.get(focusRequest.territoryKey), motionDuration(900))
      : focusMapCountry(map, geometryRef.current, focusRequest.code, countryByCode.get(focusRequest.code), motionDuration(900));
    if (focused) focusedRequestRef.current = focusRequest.requestId;
  }, [ready, focusRequest, quizMode]);

  useEffect(() => {
    if (!ready || !quizMode || !quizChoices?.options?.length) return;
    const map=mapRef.current;
    if (['true-flag','story','continent'].includes(quizChoices.type)) {
      if (!geometryRef.current) return;
      const fitCountry = () => {
        focusMapCountry(map, geometryRef.current, selectedCode, selectedCountry, motionDuration(650));
      };
      fitQuizRef.current = fitCountry;
      fitCountry();
      const observer = new ResizeObserver(fitCountry);
      observer.observe(hostRef.current);
      return () => { observer.disconnect(); fitQuizRef.current = null; };
    }
    const frame=quizChoices.type==='knowledge'?{bounds:regionBounds.Antarctica,wrapped:false}:quizMapFrame(quizChoices.options);
    if(!frame)return;
    const fit=()=>{const {width,height}=hostRef.current.getBoundingClientRect();map.stop();map.setRenderWorldCopies(true);map.fitBounds(nearestWorldBounds(frame.bounds,map.getCenter().lng),{padding:phone ? {top:Math.min(64,height*.3),bottom:Math.min(86,height*.4),left:55,right:55} : {top:Math.min(140,height*.34),bottom:Math.min(95,height*.24),left:Math.min(85,width*.24),right:Math.min(85,width*.24)},duration:motionDuration(650),maxZoom:5.4});};
    fitQuizRef.current=fit;fit();const observer=new ResizeObserver(fit);observer.observe(hostRef.current);return()=>{observer.disconnect();fitQuizRef.current=null;};
  }, [ready, quizMode, quizChoices, selectedCode, selectedCountry, phone]);

  const handlePointerDown = (event) => {
    if (!mapRef.current || event.button>0 || event.target.closest("button, input, select, .map-region-list")) return;
    activePointersRef.current.add(event.pointerId);
    if (activePointersRef.current.size>1) {
      ignoreClickUntilRef.current=Date.now()+800;
      window.clearTimeout(holdTimerRef.current);
      pressPointRef.current = null;
      return;
    }
    pressPointRef.current = { x: event.clientX, y: event.clientY };
    longPressRef.current = false;
    if (quizModeRef.current) return;
    holdTimerRef.current = window.setTimeout(() => {
      const rect = hostRef.current?.getBoundingClientRect();
      if (!rect || !pressPointRef.current) return;
      const point = [pressPointRef.current.x - rect.left, pressPointRef.current.y - rect.top];
      const rendered = mapRef.current?.queryRenderedFeatures(point, { layers: ["country-fill"] }) || [];
      const feature = rendered.find((item) => item.properties?.eligible);
      if (feature?.properties?.cca2) {
        longPressRef.current = true;
        onSelectRef.current(feature.properties.cca2, true);
        window.setTimeout(() => { longPressRef.current = false; }, 650);
      } else {
        const territory = rendered.find((item) => item.properties?.territoryKey);
        if (territory?.properties?.territoryKey) {
          longPressRef.current = true;
          const lngLat = mapRef.current?.unproject(point);
          onSelectTerritoryRef.current?.(
            territory.properties.territoryKey,
            lngLat ? [lngLat.lng, lngLat.lat] : null
          );
          window.setTimeout(() => { longPressRef.current = false; }, 650);
        }
      }
    }, 560);
  };

  const handlePointerMove = (event) => {
    if (!pressPointRef.current) return;
    if (Math.hypot(event.clientX - pressPointRef.current.x, event.clientY - pressPointRef.current.y) > 11) {
      ignoreClickUntilRef.current=Date.now()+500;
      window.clearTimeout(holdTimerRef.current);
      pressPointRef.current = null;
    }
  };

  const clearPress = event => {
    if (event.type === "pointercancel") ignoreClickUntilRef.current=Date.now()+500;
    activePointersRef.current.delete(event.pointerId);
    window.clearTimeout(holdTimerRef.current);
    pressPointRef.current = null;
  };

  const adjustZoom = (delta) => mapRef.current?.zoomTo(mapRef.current.getZoom() + delta, { duration: motionDuration(320) });
  const resetView = () => {if(quizMode&&fitQuizRef.current){fitQuizRef.current();return;}const map=mapRef.current;if(!map)return;map.setRenderWorldCopies(true);map.fitBounds(nearestWorldBounds(regionBounds.World,map.getCenter().lng), { padding: 26, duration: motionDuration(850), maxZoom: 1.4 });};
  const flyToRegion = (code) => {
    setRegion(code);
    const map=mapRef.current;if(!map)return;
    map.setRenderWorldCopies(true);
    map.fitBounds(nearestWorldBounds(regionBounds[code],map.getCenter().lng), { padding: 44, duration: motionDuration(900), maxZoom: code === "World" ? 1.4 : 3.2 });
  };

  return (
    <section className="map-shell" aria-label={t.map} onDragStart={e=>e.preventDefault()} onContextMenu={e=>e.preventDefault()} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={clearPress} onPointerCancel={clearPress}>
      <div ref={hostRef} className="map-canvas" role="application" aria-label={language === "ko" ? "핀치하거나 버튼으로 확대할 수 있는 세계 지도" : "Interactive world map. Pinch or use zoom controls."} />
      {!ready && <div className={`map-loading ${mapLoadError?'map-unavailable':''}`} role="status"><span className="loading-globe" aria-hidden="true">🌎</span><span>{mapLoadError==='unsupported'?(language==='ko'?'이 기기에서는 지도를 펼칠 수 없어요. 나라 카드와 퀴즈로 탐험해요.':'This device cannot display the map. Explore with country cards and quizzes.') :mapLoadError?t.mapError:t.mapLoading}</span>{mapLoadError&&<div className="map-recovery-actions">{mapLoadError!=='unsupported'&&<button onClick={() => setLoadAttempt(n => n + 1)}>{language === "ko" ? "지도 다시 불러오기" : "Reload map"}</button>}<button onClick={onOpenCards}>{language==='ko'?'나라 카드로 탐험':'Explore country cards'}</button><button onClick={onWordQuiz}>{language==='ko'?'이름으로 퀴즈하기':'Quiz with names'}</button></div>}</div>}
      <div className="map-topline">
        <div className="map-world-tag"><GlobeHemisphereWest size={18} weight="duotone" /><span>{t.world}</span><span className="map-dot">·</span><span>{roster.length} {language==='ko'?'탐험지':'places'}</span></div>

      </div>
      {!quizMode&&!mapLoadError&&<div className="map-region-list" role="group" aria-label={t.region}>
        {phone ? <select value="" aria-label={t.region} onChange={event => flyToRegion(event.target.value)}>
          <option value="" disabled>{language==="ko"?"🌍 대륙 이동":"🌍 Continents"}</option>
          {continentItems.map(item => <option key={item.code} value={item.code}>{item.icon} {item.label[language]}</option>)}
        </select> : continentItems.map((item) => (
          <button className={`region-chip ${region === item.code ? "active" : ""}`} key={item.code} onClick={() => flyToRegion(item.code)} aria-pressed={region === item.code}>
            <span aria-hidden="true">{item.icon}</span>{item.label[language]}
          </button>
        ))}
      </div>}
      {!mapLoadError&&<div className="map-zoom-controls">
        <button aria-label={t.zoom} title={t.zoom} onClick={() => adjustZoom(0.7)}><Plus size={19} weight="bold" /></button>
        <button aria-label={t.zoomOut} title={t.zoomOut} onClick={() => adjustZoom(-0.7)}><Minus size={19} weight="bold" /></button>
        <span className="zoom-divider" />
        <button className="reset-button" aria-label={quizMode?(['story','true-flag','continent'].includes(quizChoices?.type)?t.reset:quizChoices?.type==='knowledge'?(language==='ko'?'남극 전체 보기':'Show Antarctica'):(language==='ko'?'세 도시 함께 보기':'Show all three cities')):t.reset} title={quizMode?(['story','true-flag','continent'].includes(quizChoices?.type)?t.reset:quizChoices?.type==='knowledge'?(language==='ko'?'남극 전체 보기':'Show Antarctica'):(language==='ko'?'세 도시 함께 보기':'Show all three cities')):t.reset} onClick={resetView}><ArrowClockwise size={17} weight="bold" /></button>
      </div>}
      {!mapLoadError&&<div className="map-hold-hint"><MapPin size={14} weight="fill" />{quizMode?(['story','knowledge','continent','true-flag'].includes(quizChoices?.type)?t.choose:(language==='ko'?'도시 핀이나 보기를 골라요':'Choose a city pin or an answer')):t.hold}</div>}
      {!quizMode&&<><div className="map-region-caption"><span className="caption-sparkle">✦</span><div><b>{selectedTerritory ? (language === "ko" ? selectedTerritory.nameKo : selectedTerritory.nameEn) : countryName(selectedCountry, language)}</b><span>{selectedTerritory ? (language === "ko" ? selectedTerritory.kindKo : selectedTerritory.kindEn) : `${capitalRole(selectedCountry,language)}: ${capitalName(selectedCountry,language) || "—"}`}</span></div></div>
      <img className="travel-plane" src={assetUrl("/assets/travel-plane.png")} alt={t.plane} /></>}
      <div className="map-credit">Map: Natural Earth · <a href={assetUrl("/data/country-data-license.txt")} target="_blank" rel="noreferrer">mledoze · ODbL</a>{selectedCode!=='AQ'&&<> · <a href={selectedCountry.populationInfo?.sourceUrl||populationSourceUrl} target="_blank" rel="noreferrer">{language==='ko'?'인구':'Population'}: {selectedCode==='GL'?'Statistics Greenland':'UN'} · 2025</a></>}</div>
    </section>
  );
}

function App() {
  const phone = usePhoneLayout();
  const shortQuiz = useShortQuizLayout();
  const tablet = useTabletToolbar();
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { if (!phone) setMenuOpen(false); }, [phone]);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [initialRoute] = useState(() =>
    parseAppRoute(globalThis.window?.location?.pathname || "/", import.meta.env?.BASE_URL)
  );
  const [settings]=useState(()=>{
    const initial=launchExplorerSettings(browserStorage(), countryByCode);
    if(initialRoute.mode==='quiz'){
      initial.order=sessionOrder(quizPool(roster,priorityCountryCodes,initial.poolSize),'random');
      initial.selectedCode=initial.order[0];
    }
    return initial;
  });
  const [progress, setProgress] = useState(() => readProgress(browserStorage()));
  const [focusRequest, setFocusRequest] = useState({code:settings.selectedCode,requestId:1});
  const [collectionFilter,setCollectionFilter] = useState("priority");
  const [collectionOpen, setCollectionOpen] = useState(false);
  const [gallery,setGallery]=useState(()=>readArtGallery(browserStorage()));
  const [waveItem,setWaveItem]=useState(null),[studioRevision,setStudioRevision]=useState(0);
  const [postcardItem,setPostcardItem]=useState(null);
  useEffect(()=>{const refresh=()=>setGallery(readArtGallery(browserStorage()));window.addEventListener(galleryChangeEvent,refresh);window.addEventListener("storage",refresh);return ()=>{window.removeEventListener(galleryChangeEvent,refresh);window.removeEventListener("storage",refresh);};},[]);
  const [poolSize, setPoolSize] = useState(settings.poolSize);
  const [order,setOrder] = useState(settings.order || []);
  const [difficulty, setDifficulty] = useState('random');
  const [reviewQueue,setReviewQueue] = useState(()=>readReview(browserStorage()));
  const [reviewSaveFailed,setReviewSaveFailed] = useState(false);
  const reviewing = difficulty==='review';
  const [saveError, setSaveError] = useState("");
  const pool = useMemo(() => quizPool(roster, priorityCountryCodes, poolSize), [poolSize]);
  useEffect(() => { try { window.localStorage.setItem(progressKey, JSON.stringify(progress)); setSaveError(""); } catch { setSaveError("기록을 저장하지 못했어요. 저장 공간을 확인해 주세요."); } }, [progress]);
  const [language, setLanguage] = useState(initialRoute.language || settings.language);
  const [storyIndex,setStoryIndex]=useState(0);
  const [selectedCode, setSelectedCode] = useState(settings.selectedCode);
  const [selectedTerritory, setSelectedTerritory] = useState(null);
  const [mode, setMode] = useState(initialRoute.mode || "home");
  const install = useInstall();
  const studioOpen = mode === "colour" || mode === "custom";
  const songOpen = mode === "song";
  const [quizStatus, setQuizStatus] = useState("idle");
  const [quizChoices, setQuizChoices] = useState(() => initialRoute.mode === "quiz" ? makeRound(settings.selectedCode,'random') : null);
  const [textChoice, setTextChoice] = useState("");
  const [mapUnavailable,setMapUnavailable]=useState(false),[sessionCorrect,setSessionCorrect]=useState(0),[retriedQuestion,setRetriedQuestion]=useState(false),[newQuizStamp,setNewQuizStamp]=useState(false),[quizSoundEnabled,setQuizSoundEnabled]=useState(false);
  const quizSound=useRef();if(!quizSound.current)quizSound.current=createQuizSound();
  useEffect(()=>()=>quizSound.current.dispose(),[]);
  const handleMapUnavailable=useCallback(kind=>{setMapUnavailable(kind==='unsupported');if(kind==='unsupported')setQuizChoices(question=>question?.type==='map'?{...question,type:'word'}:question);},[]);
  const [region, setRegion] = useState(countryByCode.get(settings.selectedCode)?.region||"World");
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchRequest,setSearchRequest]=useState(0);
  const solvedCount = progress.solved.filter(code => countryByCode.has(code)).length;
  const [announcement, setAnnouncement] = useState("");
  const finished = quizStatus==='correct' && sessionCorrect===order.length;
  const quizPaused = finished || reviewing || searchOpen || collectionOpen || (phone && menuOpen);
  const advanceActionRef=useRef(),advanceStateRef=useRef(),autoAdvance=useRef(),answerLock=useRef(false),questionHeading=useRef(),focusQuestion=useRef(false);
  if(!autoAdvance.current)autoAdvance.current=createQuizAdvance({onAdvance:question=>advanceActionRef.current?.(question)});
  advanceActionRef.current=question=>{if(mode==='quiz'&&quizStatus==='correct'&&quizChoices===question&&!quizPaused&&document.visibilityState!=='hidden')nextCountry();};
  advanceStateRef.current={mode,status:quizStatus,question:quizChoices,blocked:quizPaused};
  useEffect(()=>{
    autoAdvance.current.queue({mode,status:quizStatus,question:quizChoices,blocked:quizPaused||document.visibilityState==='hidden'});
    return ()=>autoAdvance.current.cancel();
  },[mode,quizStatus,quizChoices,quizPaused,poolSize,difficulty]);
  useEffect(()=>{const visibility=()=>{if(document.visibilityState==='hidden')autoAdvance.current.cancel();else autoAdvance.current.queue(advanceStateRef.current);};document.addEventListener('visibilitychange',visibility);return()=>{document.removeEventListener('visibilitychange',visibility);autoAdvance.current.cancel();};},[]);
  useEffect(()=>{
    if(mode!=='quiz' || !quizChoices || !focusQuestion.current) return;
    focusQuestion.current=false;
    const heading=questionHeading.current;
    heading?.closest('.quiz-card')?.scrollTo(0,0);
    heading?.focus({preventScroll:true});
  },[mode,quizChoices]);
  const openSearch=useCallback(open=>{if(open)autoAdvance.current.cancel();setSearchOpen(open);},[]);
  const t = copy[language];
  const searchRef = useRef(null);
  const country = countryByCode.get(selectedCode);
  useEffect(() => {
    const storage = browserStorage();
    if (mode === "home") {
      const saved = readExplorerSettings(storage, countryByCode);
      if (saved.language !== language) saveExplorerSettings(storage, { ...saved, language });
      return;
    }
    saveExplorerSettings(storage, {language,selectedCode,mode,poolSize,difficulty});
  }, [language,selectedCode,mode,poolSize,difficulty]);
  const place = capitalPoints[selectedCode];
  const learning = learningData[selectedCode];
  const collectionCountries = collectionFilter === "priority" ? priorityCountryCodes.map(code=>countryByCode.get(code)) : collectionFilter === "visited" ? roster.filter(entry=>progress.discovered.includes(entry.code)) : roster;
  useEffect(()=>setStoryIndex(0),[selectedCode]);

  useEffect(() => {
    document.documentElement.lang = language;
    const seo = routeSeoMeta(mode, language);
    if (seo?.title) document.title = seo.title;
    const desc = document.querySelector('meta[name="description"]');
    if (desc && seo?.description) desc.setAttribute("content", seo.description);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical && typeof window !== "undefined" && /^https?:/.test(window.location?.protocol || "")) {
      const path = routePathFor(mode, import.meta.env.BASE_URL);
      canonical.setAttribute("href", `${window.location.origin}${path}`);
    }
  }, [language, mode]);

  useEffect(() => {
    const keyboard = (event) => {
      if (event.key === "Escape") {setSearchOpen(false);setCollectionOpen(false);}
    };
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, []);

  const matchingCountries = useMemo(() => searchCountryMatches(roster,search,{language,includeTerritories:true}), [search,language]);

  const selectCountry = useCallback((code, fly = false) => {
    if (!countryByCode.has(code)) return;
    const found = countryByCode.get(code);
    autoAdvance.current.cancel();answerLock.current=false;focusQuestion.current=false;
    setCollectionOpen(false);
    setSelectedCode(code);
    setDetailsOpen(false);
    setSelectedTerritory(null);
    setProgress(v => addProgress(v, "discovered", code));
    setRegion(found.region || "World");
    setMode(current=>current === "colour" || current === "custom" ? current : "explore");
    setQuizStatus("idle");
    setQuizChoices(null);
    setSearch("");
    setSearchOpen(false);
    setAnnouncement(`${language === "ko" ? found.nameKo : found.name} ${language === "ko" ? "도착!" : "selected!"}`);
    if (fly) setFocusRequest(previous => ({code, territoryKey: null, requestId:(previous?.requestId || 0) + 1}));
  }, [language]);

  const selectTerritory = useCallback((territoryKey, clickCoordinates = null, fly = false) => {
    const territory = territoryByKey.get(territoryKey);
    if (!territory || !countryByCode.has(territory.linkedCode)) return;
    const linked = countryByCode.get(territory.linkedCode);
    autoAdvance.current.cancel();answerLock.current=false;focusQuestion.current=false;
    setCollectionOpen(false);
    setSelectedCode(territory.linkedCode);
    setDetailsOpen(true);
    setSelectedTerritory({ ...territory, clickCoordinates });
    setProgress(v => addProgress(v, "discovered", territory.linkedCode));
    setRegion(territory.region || linked.region || "World");
    setMode(current => fly ? "explore" : (current === "colour" || current === "custom" ? current : "explore"));
    setQuizStatus("idle");
    setQuizChoices(null);
    setSearch("");
    setSearchOpen(false);
    setAnnouncement(
      language === "ko"
        ? `${territory.nameKo} — ${linked.nameKo}과(와) 연결해 탐험해요!`
        : `${territory.nameEn} — Linked to ${linked.name}!`
    );
    if (fly) setFocusRequest(previous => ({ code: territory.linkedCode, territoryKey: territory.key, requestId: (previous?.requestId || 0) + 1 }));
  }, [language]);

  const syncUrl = useCallback((path, replace = false) => {
    if (typeof window === "undefined" || !window.history?.pushState) return;
    if (window.location?.pathname === path) return;
    try {
      window.history[replace ? "replaceState" : "pushState"](null, "", path);
    } catch {}
  }, []);

  const changeLanguage = useCallback((nextLang) => {
    setLanguage(nextLang);
    if (typeof window !== "undefined" && window.location?.pathname) {
      const current = parseAppRoute(window.location.pathname, import.meta.env.BASE_URL);
      if (current.language) {
        syncUrl(languageRoutePath(nextLang, import.meta.env.BASE_URL));
      }
    }
  }, [syncUrl]);

  const showQuestion = (code,questionType,updateUrl,previous) => {
    const question = questionType==='review'
      ? replayRound(reviewQueue.find(entry=>entry.code===code),mapUnavailable)
      : makeRound(code,questionType,{previous,mapUnavailable});
    const destination = countryByCode.get(question.recipe.code);
    autoAdvance.current.cancel();
    answerLock.current=false;
    focusQuestion.current=true;
    setDetailsOpen(false);
    setSelectedTerritory(null);
    setSelectedCode(destination.code);
    setRegion(destination.region);
    setFocusRequest(prev=>({code:destination.code,territoryKey:null,requestId:prev.requestId+1}));
    setDifficulty(questionType);
    setMode("quiz");
    if (updateUrl) syncUrl(routePathFor("quiz", import.meta.env.BASE_URL));
    setQuizStatus("idle");
    setTextChoice("");
    setRetriedQuestion(false);
    setNewQuizStamp(false);
    setQuizChoices(question);
    setAnnouncement(quizQuestionText(question,destination,language));
  };

  const startSession = (type='random', first, choices=pool, updateUrl=true) => {
    // A quiz opened from a destination card must include that destination
    // without removing any country from the chosen study set.
    if (mode==='explore' && first && type!=='review' && !choices.some(item=>item.code===first)) {
      const all=quizPool(roster,priorityCountryCodes,roster.length);
      const size=quizSizes.find(n=>n>all.findIndex(item=>item.code===first));
      choices=all.slice(0,size);
      setPoolSize(size);
    }
    const codes=sessionOrder(type==='review'?reviewQueue:choices,type,first);
    if(!codes.length) return;
    setOrder(codes);
    setSessionCorrect(0);
    showQuestion(codes[0],type,updateUrl);
  };

  const chooseQuizType = type => startSession(type,type==='random'?undefined:selectedCode);

  const openMode = (next, updateUrl = true) => {
    setDetailsOpen(false);
    setMenuOpen(false);
    autoAdvance.current.cancel();
    setSearchOpen(false);
    if (next === "home") {
      setCollectionOpen(false);
      setPostcardItem(null);
      setWaveItem(null);
    }
    if (next === "quiz") {
      startSession('random',undefined,pool,updateUrl);
    } else {
      setMode(next);
      if (updateUrl) syncUrl(routePathFor(next, import.meta.env.BASE_URL));
    }
  };

  const routeSyncRef = useRef();
  routeSyncRef.current = () => {
    const parsed = parseAppRoute(window.location?.pathname || "/", import.meta.env.BASE_URL);
    if (parsed.language) setLanguage(parsed.language);
    openMode(parsed.mode || "home", false);
  };
  useEffect(() => {
    const onPopState = () => routeSyncRef.current?.();
    const onPageShow = event => {
      if (event.persisted && parseAppRoute(window.location.pathname, import.meta.env.BASE_URL).mode==='quiz') {
        routeSyncRef.current?.();
      }
    };
    window.addEventListener("popstate", onPopState);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  const answerQuiz = (id) => {
    if (!canAnswerQuiz(quizStatus)||answerLock.current) return;
    const option=quizChoices?.options.find(choice=>choice.id===id);if(!option)return;
    answerLock.current=option.correct;
    const correct=option.correct;setTextChoice(id);
    setQuizStatus(correct ? "correct" : "wrong");
    const queue=updateReview(reviewQueue,quizChoices,{review:reviewing,correct,retried:retriedQuestion});
    if(queue!==reviewQueue){
      setReviewQueue(queue);
      setReviewSaveFailed(!writeReview(browserStorage(),queue));
    }
    if (correct) { setNewQuizStamp(!progress.solved.includes(selectedCode));setSessionCorrect(value=>value+1);quizSound.current.play(quizSoundEnabled,true);setProgress(v => addProgress(addProgress(v, "discovered", selectedCode), "solved", selectedCode)); }
    else setRetriedQuestion(true);
  };

  const nextCountry = () => {
    if(finished) return startSession(reviewing && !reviewQueue.length?'random':difficulty);
    showQuestion(order[sessionCorrect],difficulty,false,quizChoices);
  };

  const handleSearchInput = (value) => {
    if(value.trim())autoAdvance.current.cancel();
    setSearch(value);
    setSearchOpen(Boolean(value.trim()));
  };

  const chooseSearchResult = (code, territoryKey = null) => {
    if (phone && !studioOpen) syncUrl(routePathFor("explore", import.meta.env.BASE_URL));
    if (territoryKey) selectTerritory(territoryKey, null, true);
    else selectCountry(code, true);
    setSearch("");
  };

  const renderFlag = (code, size = "medium") => <img key={code} className={`flag-svg flag-${size}`} src={assetUrl(`/flags/${code.toLowerCase()}.svg`)} draggable={false} alt={`${countryByCode.get(code)?.name || code} ${code==='AQ'?'unofficial symbol':'flag'}`}/>;

  if (mode === "home") {
    return <Welcome language={language} title={t.appName} onLanguage={changeLanguage} onChoose={openMode} install={install} />;
  }
  const ko = language === "ko";
  const quizType = mode === "quiz" ? quizChoices?.type : null;
  const showMap = quizType!=='postcard' && (!phone || mode === "explore" || quizType === "map");
  const reviewDone = reviewing && reviewQueue.length===0;
  const nextLabel = reviewDone ? (ko?'랜덤 퀴즈로':'Play mixed quiz')
    : finished ? (ko?'새 판 시작':'Play again') : (ko?'다음 문제':'Next question');
  const postcard = quizType==='postcard' && <QuizPostcard key={selectedCode} place={place} language={language} />;
  const quizTitle = {
    story:ko?'지식 퀴즈':'Story quiz', knowledge:ko?'남극 탐험 퀴즈':'Antarctic explorer quiz',
    'true-flag':ko?'올바른 국기 퀴즈':'True flag quiz', flag:ko?'국기 맞추기 퀴즈':'Flag quiz',
    continent:ko?'대륙 퀴즈':'Continent quiz',postcard:ko?'엽서 퀴즈':'Postcard quiz',
    map:ko?'지도에서 찾기':'Find on map', word:ko?'수도 이름':'Capital names'
  }[quizType];
  const infoTitle = countryName(country, language);
  const compactQuizHeader = phone || quizType === "story";
  const inlineStoryFlag = quizType === "story" && shortQuiz && quizStatus !== "idle";
  const countryFlag = showCountryFlag(quizType, selectedCode, quizStatus) && (
    <img key={selectedCode} className="quiz-country-flag" draggable={false}
      src={assetUrl(`flags/${selectedCode.toLowerCase()}.svg`)}
      alt={ko ? `${infoTitle} 국기` : `Flag of ${infoTitle}`}/>
  );
  const questionText = mode === "quiz" ? quizQuestionText(quizChoices, country, language) : null;
  const speaker = <NarrationButton
    text={questionText ?? countryName(country, language)}
    language={language}
    label={questionText ? (ko ? "문제 듣기" : "Read question") : t.speak}
    question={mode === "quiz" ? quizChoices : null}
    answer={textChoice}
  />;
  const homeLabel = language === "ko" ? "첫 화면으로" : "Home";
  return (
    <div className={`app-shell ${studioOpen?"studio-screen":songOpen?"song-screen":"map-screen"}`} onDragStart={e=>e.preventDefault()}>
      <header className="topbar" data-mode={mode}><div className={tablet ? "toolbar-line tablet-toolbar" : "toolbar-line"}>
        {phone || tablet ? (
          <ActivityNav mode={mode} language={language} choose={openMode}
            onMore={phone ? () => setMenuOpen(true) : undefined} />
        ) : <>
        <button type="button" className="brand-block" onClick={() => openMode("home")} aria-label={homeLabel} title={homeLabel}>
          <span className="brand-mark"><img src={assetUrl("/assets/welcome/guide.webp")} alt="" /></span>
          <House className="brand-home" size={22} weight="fill" aria-hidden="true"/>
          <span className="brand-words"><strong>{t.appName}</strong></span>
        </button>
        <nav className="activity-tabs" aria-label={language==='ko'?'학습 모드':'Learning mode'}>
          {[['explore',GlobeHemisphereWest,language==='ko'?'지도 탐험':'Explore'],['quiz',MapPin,language==='ko'?'탐험 퀴즈':'Explorer quiz'],['colour',PaintBrush,language==='ko'?'국기 색칠':'Colour flags'],['custom',Palette,language==='ko'?'내 국기 만들기':'Create flag'],['song',MusicNotes,'SONG🎵']].map(([id,Icon,label])=><button key={id} className={mode===id?'active':''} aria-pressed={mode===id} onClick={()=>openMode(id)} aria-label={label} title={label}><Icon size={20} weight="duotone"/><span className="activity-label">{label}</span></button>)}

        </nav>
        </>}
        <CountrySearch tablet={tablet} language={language} value={search} open={searchOpen} openRequest={searchRequest} onOpen={openSearch} onChange={handleSearchInput} onSelect={chooseSearchResult} selectedCode={selectedCode} selectedTerritoryKey={selectedTerritory?.key || null} results={matchingCountries} inputRef={searchRef}/>
        {phone ? <ExplorerMenu language={language} open={menuOpen}
          onClose={()=>setMenuOpen(false)} onSearch={()=>setSearchRequest(n=>n+1)}
          onCollection={()=>setCollectionOpen(true)} onLanguage={changeLanguage}
          solved={solvedCount} total={roster.length}/> :
        <div className="topbar-actions">
          <button className="stamps-pill" onClick={()=>{autoAdvance.current.cancel();setCollectionOpen(true);}} aria-haspopup="dialog" aria-label={`${t.progress} ${solvedCount}/${roster.length} · ${language==='ko'?'나라 카드 열기':'Open country cards'}`}><span className="stamp-icon"><Star size={17} weight="fill" /></span><span className="stamp-label">{tablet ? (ko ? "도장" : "Stamps") : t.progress}</span><b>{solvedCount}<i>/{roster.length}</i></b><span className="stamps-track"><span style={{ width: `${solvedCount / roster.length * 100}%` }} /></span></button>
          <div className="language-toggle" role="group" aria-label={t.language}>
            <button className={language === "ko" ? "active" : ""} aria-pressed={language === "ko"} onClick={() => changeLanguage("ko")}>한글</button>
            <button className={language === "en" ? "active" : ""} aria-pressed={language === "en"} onClick={() => changeLanguage("en")}>EN</button>
          </div>
          <button className="mobile-language-toggle" aria-label={language==='ko'?'Switch to English':'한국어로 바꾸기'} title={language==='ko'?'English':'한글'} onClick={()=>changeLanguage(language==='ko'?'en':'ko')}>{language==='ko'?'한':'EN'}</button>
        </div>}
      </div></header>

      <main className="main-content">

        {mode==='quiz' && <section className="learning-controls" aria-label={language==='ko'?'퀴즈 설정':'Quiz settings'}>
          {reviewing ?
            <span className="review-count" role="status">{reviewDone ? (ko?'복습 완료!':'All done!') : ko?`남은 ${reviewQueue.length}개`:`${reviewQueue.length} left`}</span> :
          <label>{!phone && (ko?'학습 묶음':'Study set')} <select aria-label={ko?'학습 묶음':'Study set'} value={poolSize} onChange={e=>{
            const size=Number(e.target.value);
            setPoolSize(size);
            const choices=quizPool(roster,priorityCountryCodes,size);
            startSession(difficulty,undefined,choices);
          }}>{quizSizes.map(n=><option key={n} value={n}>{phone?(ko?(n===roster.length?'전체':n+'개국'):(n===roster.length?'All':n+' places')):n===48?(language==='ko'?'주요 48개국':'Priority 48'):n===roster.length?(language==='ko'?`전체 ${n}곳`:`All ${n} places`):language==='ko'?`${n}개국`:`${n} countries`}</option>)}</select></label>}
          <label>{!phone && (ko?'문제 방식':'Question type')}
            <select aria-label={ko?'문제 방식':'Question type'} value={difficulty.startsWith('true-flag')?'true-flag':(mapUnavailable&&difficulty==='mixed'?'word':difficulty)} onChange={e=>chooseQuizType(e.target.value)}>
              <option value="random">{ko?'랜덤 퀴즈':'Mixed quiz'}</option>
              <option value="word">{ko?'수도 이름':'Capital names'}</option>
              <option value="true-flag">{phone?(ko?'진짜 국기':'True flag'):ko?'올바른 국기 고르기 (6개)':'Pick the true flag (6)'}</option>
              <option value="flag">{phone?(ko?'국기 맞추기':'Flag quiz'):ko?'국기 보고 나라 찾기':'Match the flag'}</option>
              <option value="mixed" disabled={mapUnavailable}>{ko?'지도에서 찾기':'Find on map'}</option>
              <option value="story">{ko?'지식 퀴즈':'Story quiz'}</option>
              <option value="postcard">{ko?'엽서 퀴즈':'Postcard quiz'}</option>
              <option value="continent">{ko?'대륙 퀴즈':'Continent quiz'}</option>
              <option value="review" disabled={!reviewQueue.length}>{reviewing && phone ? (ko?'오답 복습':'Review') : (ko?'틀린 문제 다시 풀기':'Review mistakes')+' ('+reviewQueue.length+')'}</option>
            </select>
          </label>
          {difficulty.startsWith('true-flag') && (
            <div className="true-flag-submodes" role="group" aria-label={language==='ko'?'올바른 국기 퀴즈 유형':'True flag quiz mode'}>
              {[
                {id:'true-flag',ko:'종합 (기본+심화)',en:'Mixed (#1–6)'},
                {id:'true-flag-real',ko:'기본 (#유형1)',en:'Basic (#1)'},
                {id:'true-flag-trick',ko:'심화 (#유형2~6)',en:'Challenge (#2–6)'},
              ].map(sub=>(
                <button key={sub.id} type="button" className={`true-flag-pill ${difficulty===sub.id?'active':''}`} aria-pressed={difficulty===sub.id} onClick={()=>startSession(sub.id,selectedCode)}>{language==='ko'?sub.ko:sub.en}</button>
              ))}
            </div>
          )}
          {reviewing ?
            <button onClick={()=>startSession()}>{ko?'랜덤으로':'Mix'}</button> :
          <button title={ko?'묶음 첫 나라부터':'Start this set'} aria-label={ko?'묶음 첫 나라부터':'Start this set'} onClick={()=>startSession(difficulty,pool[0].code)}>{phone ? <><ArrowClockwise size={15}/>{ko?'처음부터':'Restart'}</> : language==='ko'?'묶음 첫 나라부터':'Start this set'}</button>}
          <button className="quiz-sound-toggle" aria-pressed={quizSoundEnabled} aria-label={language==='ko'?`퀴즈 소리 ${quizSoundEnabled?'끄기':'켜기'}`:`Turn quiz sound ${quizSoundEnabled?'off':'on'}`} title={language==='ko'?`퀴즈 소리 ${quizSoundEnabled?'끄기':'켜기'}`:`Quiz sound ${quizSoundEnabled?'off':'on'}`} onClick={()=>setQuizSoundEnabled(value=>!value)}>{quizSoundEnabled?<SpeakerHigh size={20}/>:<SpeakerSlash size={20}/>}</button>
        </section>}
        {studioOpen && <FlagStudio key={`${selectedCode}:${mode}:${studioRevision}`} initialCode={selectedCode} initialCustom={mode==='custom'} language={language} onPreview={setWaveItem} onCountryChange={code=>selectCountry(code,true)} onModeChange={custom=>openMode(custom?'custom':'colour')} onOpenArtwork={(code,custom)=>{selectCountry(code,true);setMode(custom?'custom':'colour');}}/>}
        {songOpen && <SongStage language={language} />}
        {reviewSaveFailed && <p className="save-alert" role="alert">{ko?'오답을 저장하지 못했어요. 이 화면에서만 복습할 수 있어요.':'Could not save mistakes. Review is available in this session only.'}</p>}
        {saveError && <p className="save-alert" role="alert">{language==='ko'?saveError:'Could not save your progress. Check available storage.'}</p>}
        {collectionOpen&&<CountryCollection language={language} filter={collectionFilter} onFilter={setCollectionFilter} countries={collectionCountries} gallery={gallery} progress={progress} exploredCount={progress.discovered.filter(code=>countryByCode.has(code)).length} solvedCount={solvedCount} onClose={()=>setCollectionOpen(false)} onCountry={code=>{selectCountry(code,true);setMode("explore");}} onPreview={setWaveItem} onEdit={item=>{const defaults=readStudioDraft(browserStorage(),item.code,true);saveStudioDraft(browserStorage(),item.code,true,artworkDraft(item,defaults));setSelectedCode(item.code);setMode("custom");setStudioRevision(v=>v+1);setCollectionOpen(false);}} onDelete={item=>{try{const next=deleteCustomCountry(browserStorage(),item.id);setGallery(next);window.dispatchEvent(new Event(galleryChangeEvent));return true;}catch{return false;}}}/>}

        {waveItem&&<FlagWavePreview item={waveItem} language={language} onClose={()=>setWaveItem(null)}/>}
        {!studioOpen && !songOpen && <>
        <div className="intro-row">
          <div className="intro-copy"><div className="eyebrow"><Sparkle size={14} weight="fill" />{t.journey}</div><h1>{quizType ? (reviewing ? (ko?'틀린 문제 다시 풀기':'Review mistakes') : (ko?'탐험 퀴즈':'Explorer quiz')) : t.worldTrip}</h1></div>
          <div className="intro-note"><span className="note-icon">✈</span><span>{quizType ? (reviewing ? (ko?'한 번에 맞히면 복습 완료!':'Get it right on the first try to clear it!') : (ko?'세 문제를 맞히면 별 세 개!':'Earn three stars for three correct answers!')) : t.hold}</span><span className="note-sparkle">✦</span></div>
        </div>
        <div data-quiz={quizType} className={`adventure-layout ${mode === "quiz" && quizChoices?.type === "true-flag" ? "is-true-flag-quiz" : ""}`}>
          {!phone && postcard}
          {showMap && <MapView
            phone={phone}
            language={language}
            selectedCode={selectedCode}
            selectedCountry={country}
            selectedTerritory={selectedTerritory}
            onSelect={selectCountry}
            onSelectTerritory={selectTerritory}
            onAnswer={answerQuiz}
            quizMode={mode === "quiz"}
            quizStatus={quizStatus}
            quizChoices={quizChoices}
            textChoice={textChoice}
            region={region}
            setRegion={setRegion}
            focusRequest={focusRequest}
            onUnavailable={handleMapUnavailable}
            onOpenCards={()=>{autoAdvance.current.cancel();setCollectionOpen(true);}}
            onWordQuiz={()=>startSession('word',selectedCode)}
          />}

          <aside className={`country-card ${mode === "quiz" ? `quiz-card quiz-result-${quizStatus}` : ""}`}>
            {(!compactQuizHeader || mode !== "quiz") && <div className="card-topline"><span className="card-kicker"><Compass size={16} weight="fill" />{mode === "quiz" ? quizTitle : t.today}</span>{mode==='explore'&&place?.image&&<PostcardPreview compact key={selectedCode} place={place} language={language} onOpen={event=>setPostcardItem({country,place,trigger:event.currentTarget})}/>}{speaker}</div>}

            {mode === "explore" ? (
              <>
              {phone && <>
                <div className="phone-destination">
                  {renderFlag(selectedCode)}
                  <div><strong>{selectedTerritory ? (ko ? selectedTerritory.nameKo : selectedTerritory.nameEn) : countryName(country, language)}</strong>
                  <span>{selectedTerritory ? countryName(country, language) : `${capitalRole(country,language)} · ${capitalName(country,language)}`}</span></div>
                </div>
                {learning && !selectedTerritory && <div className="phone-story">
                  <button aria-label={ko?'이전 이야기':'Previous story'} onClick={()=>setStoryIndex(i=>adjacentStoryIndex(learning.facts, i, -1))}><CaretLeft size={20}/></button>
                  <button aria-haspopup="dialog" onClick={()=>setDetailsOpen(true)}>
                    <small>{ko?'이야기':'Story'} {storyIndex+1}/{learning.facts.length}</small>
                    <span aria-live="polite">{learning.facts[storyIndex]?.[language]}</span>
                  </button>
                  <button aria-label={ko?'다음 이야기':'Next story'} onClick={()=>setStoryIndex(i=>adjacentStoryIndex(learning.facts, i, 1))}><ArrowRight size={20}/></button>
                </div>}
                <div className="phone-actions">
                  <button aria-haspopup="dialog" onClick={()=>setDetailsOpen(true)}><Compass size={18} weight="duotone"/>{ko?'나라 더보기':'Explore more'}</button>
                  <button onClick={()=>startSession('random',selectedCode)}>{ko?'퀴즈 풀기':'Start quiz'} <ArrowRight size={17}/></button>
                </div>
              </>}
              <PhoneSheet phone={phone} open={detailsOpen} onClose={()=>setDetailsOpen(false)} title={infoTitle} language={language}>
              <div className="country-overview">
                <div className="country-detail-stack">
                {selectedTerritory && (
                  <div className="territory-callout" role="region" aria-label={language === "ko" ? "선택한 지역 안내" : "Selected territory info"}>
                    <div className="territory-callout-head">
                      <span className="territory-callout-badge"><MapPin size={14} weight="fill" aria-hidden="true" />{language === "ko" ? selectedTerritory.kindKo : selectedTerritory.kindEn}</span>
                      <button type="button" className="territory-callout-close" aria-label={language === "ko" ? "지역 안내 닫기" : "Close territory info"} onClick={() => {setSelectedTerritory(null);setDetailsOpen(false);}}><X size={14} weight="bold" /></button>
                    </div>
                    <strong className="territory-callout-title">
                      {language === "ko" ? selectedTerritory.nameKo : selectedTerritory.nameEn}
                      {language === "ko" && selectedTerritory.nameEn !== selectedTerritory.nameKo ? <small>{selectedTerritory.nameEn}</small> : null}
                    </strong>
                    {(language === "ko" ? selectedTerritory.capitalKo : selectedTerritory.capitalEn) && (
                      <span className="territory-callout-capital">{language === "ko" ? `중심 도시 · ${selectedTerritory.capitalKo}` : `Main centre · ${selectedTerritory.capitalEn}`}</span>
                    )}
                    <p>{language === "ko" ? selectedTerritory.noteKo : selectedTerritory.noteEn}</p>
                    <button type="button" className="territory-callout-link" onClick={() => selectCountry(selectedTerritory.linkedCode, true)}>
                      <span>{language === "ko" ? `${countryName(country, "ko")} 본토로 지도 이동` : `Focus ${countryName(country, "en")} on map`}</span>
                      <ArrowRight size={14} weight="bold" />
                    </button>
                  </div>
                )}
                <CountryCardFace country={country} language={language} solved={progress.solved.includes(selectedCode)}/>
                <CountryAnthemBar country={country} language={language}/>
                {country.capitalNote?.[language] && <details className="capital-context"><summary>{language==='ko'?'수도 이야기 더 보기':'About the capital'}</summary><p>{country.capitalNote[language]}</p></details>}
                {!place?.coordinates && <div className="map-only-note"><MapPin size={14} />{t.mapOnly}</div>}
                <button className="primary-action" onClick={()=>startSession('random',selectedCode) }><span className="action-star"><Sparkle size={17} weight="fill" /></span><span>{t.start}</span><ArrowRight size={20} weight="bold" /></button>
                </div>
                {learning && <section className="story-reader" aria-label={t.moreFacts}>
                  <div className="story-nav"><button type="button" aria-label={language==='ko'?'이전 이야기':'Previous story'} title={language==='ko'?'이전 이야기':'Previous story'} onClick={()=>setStoryIndex(i=>adjacentStoryIndex(learning.facts, i, -1))}><CaretLeft size={18}/></button><span aria-label={language==='ko'?`이야기 ${storyIndex+1} / ${learning.facts.length}`:`Story ${storyIndex+1} of ${learning.facts.length}`}>{storyIndex+1}/{learning.facts.length}</span><button type="button" aria-label={language==='ko'?'다음 이야기':'Next story'} title={language==='ko'?'다음 이야기':'Next story'} onClick={()=>setStoryIndex(i=>adjacentStoryIndex(learning.facts, i, 1))}><ArrowRight size={18}/></button></div>
                  <p aria-live="polite">{learning.facts[storyIndex]?.[language]}</p>
                  <details className="story-keywords"><summary>{language==='ko'?'탐험 키워드':'Explorer words'} · {learning.keywords.length}</summary><div className="keyword-cloud">{learning.keywords.map(word=><button type="button" key={word.en} data-kind={word.type} data-artwork={Boolean(word.artwork)} aria-label={`${word[language]} ${language==='ko'?'태그로 탐험지 찾기':'tag · Find places'}`} onClick={()=>{setDetailsOpen(false);setSearch(word[language]);setSearchRequest(value=>value+1);openSearch(true);}}>{word.artwork?'✦ ':''}{word[language]}</button>)}</div>{selectedCode==='AQ'&&<div className="polar-symbols">{antarcticSymbols.map(symbol=><figure key={symbol.image}><img src={assetUrl(symbol.image)} alt={symbol.label[language]} loading="lazy" decoding="async" draggable={false}/><figcaption>{symbol.label[language]}</figcaption></figure>)}</div>}</details>
                </section>}
                <div className="card-footnote"><span className="tiny-plane">✈</span>{t.countryHint}</div>
              </div>
              </PhoneSheet>
              </>
            ) : (
              <>
                {quizType === 'story' && !inlineStoryFlag && countryFlag && (
                  <div className="story-flag">{countryFlag}</div>
                )}
                {!phone && quizType !== 'story' && quizType !== 'postcard' && (
                  <div className="quiz-banner">
                    {countryFlag || <div className="quiz-banner-icon"><MapPin size={21} weight="fill" /></div>}
                    <div>
                      <span>{t.selected}</span>
                      <strong>{quizType === 'flag' && quizStatus !== 'correct'
                        ? (ko ? '어느 나라의 국기일까요?' : 'Mystery flag') : infoTitle}</strong>
                    </div>
                    <span className="quiz-step">{Math.min(sessionCorrect+(quizStatus==='correct'?0:1),order.length)}<i>/{order.length}</i></span>
                  </div>
                )}
                <div className="quiz-journey" aria-label={language==='ko'?`이번 탐험 정답 ${sessionCorrect}개`:`This adventure: ${sessionCorrect} correct answers`}><span className="journey-stars" aria-hidden="true">{[0,1,2].map(index=><Star key={index} size={19} weight={((sessionCorrect-1)%3+1)>index&&sessionCorrect>0?'fill':'regular'}/>)}</span><span>{compactQuizHeader ? (ko ? `정답 ${sessionCorrect}/${order.length}` : `${sessionCorrect}/${order.length} correct`) : ko?`이번 탐험 · 정답 ${sessionCorrect}/${order.length}`:`This adventure · ${sessionCorrect}/${order.length} correct`}</span>{compactQuizHeader && quizStatus==="wrong" && <b className="retry-prompt" role="status">{ko?"다시 골라 봐요!":"Try again!"}</b>}{compactQuizHeader && speaker}</div>
                {phone && postcard}
                <div className="quiz-question-wrap"><span className="question-label"><Sparkle size={14} weight="fill" />{quizChoices?.type==='knowledge'?(language==='ko'?'극지 탐험 퀴즈':'Polar explorer quiz'):quizChoices?.type==='true-flag'?(quizChoices.variantMode==='trick'?(language==='ko'?'심화 국기 퀴즈 · #유형2~6':'Challenge flag quiz · #Types 2–6'):(language==='ko'?'기본 국기 퀴즈 · #유형1':'Basic flag quiz · #Type 1')):quizChoices?.type==='flag'?(language==='ko'?'국기 보고 나라 찾기':'Match the flag'):quizType==='postcard'?(ko?'그림을 눌러 크게 보세요':'Tap the picture to zoom'):quizType==='continent'?(ko?'세계의 대륙':'World continents'):t.discover}</span>
                  {phone && countryFlag && (quizType === 'word' || quizType === 'continent') && (
                    <div className="quiz-mystery-flag-wrap">{countryFlag}</div>
                  )}
                  {phone && quizType === 'map' && countryFlag}
                  {quizChoices?.type==='flag'&&<div className="quiz-mystery-flag-wrap"><img key={selectedCode} className="quiz-mystery-flag" src={assetUrl(`/flags/${selectedCode.toLowerCase()}.svg`)} draggable={false} alt={language==='ko'?'어느 나라의 국기일까요?':'Mystery flag to identify'}/></div>}
                  {(quizType==='story'||difficulty==='story') && <div className="story-round">
                  {inlineStoryFlag && countryFlag}
                  {difficulty==='story' ? <select aria-label={ko?'지식 퀴즈 나라':'Story quiz country'} value={selectedCode}
                    onChange={event=>startSession('story',event.target.value)}>
                    {pool.map(item=><option key={item.code} value={item.code}>{countryName(item,language)}</option>)}
                  </select> : countryName(country,language)}
                </div>}
                <h2 ref={questionHeading} tabIndex={-1}>{questionText}</h2><p>{quizChoices?.type === "true-flag" ? (quizChoices.subPrompt?.[language] || t.choose) : quizChoices?.type === "map" ? t.lookFor : t.choose}</p></div>

                {quizChoices?.type === "true-flag" ? (
                  <FlagGridQuizAnswers
                    question={quizChoices}
                    status={quizStatus}
                    selectedId={textChoice}
                    language={language}
                    onAnswer={answerQuiz}
                    correctText={quizRewardText({count:sessionCorrect,retried:retriedQuestion,newStamp:newQuizStamp,language})}
                    wrongText={language==='ko'?'아쉬워요! 다시 자세히 보고 올바른 국기를 골라보세요.':'Close! Look carefully and try another flag.'}
                  />
                ) : (
                  <CapitalQuizAnswers
                    storyNumber={quizChoices?.storyNumber}
                    facts={learning?.facts}
                    options={quizChoices?.options} status={quizStatus} selectedId={textChoice} language={language} onAnswer={answerQuiz} correctText={quizRewardText({count:sessionCorrect,retried:retriedQuestion,newStamp:newQuizStamp,language})} wrongText={language==='ko'?'괜찮아요! 다른 보기를 골라보세요.':'Keep exploring! Try another answer.'}/>
                )}
                {finished && !reviewDone && <div role="status" className="review-note">
                  {ko?`이번 판 완료! ${order.length}곳을 모두 탐험했어요.`:`Round complete! You explored all ${order.length} places.`}
                </div>}
                {reviewing && quizStatus==='correct' && <div className="review-note" role="status">
                  {reviewDone ? (ko?'틀린 문제를 모두 맞혔어요!':'You cleared every mistake!') :
                   retriedQuestion ? (ko?'한 번 더 복습할 수 있게 남겨 뒀어요.':'Saved for another try.') :
                   (ko?'복습 목록에서 지웠어요.':'Cleared from review.')}
                </div>}
                {quizChoices?.explanation && quizStatus==='correct' && (
                  <div className="story-explanation" role="status">
                    <strong>{quizType==='story' ? (quizChoices.storyNumber ? (ko?'이야기 ':'Story ')+quizChoices.storyNumber : (ko?'탐험 키워드':'Explorer words')) : countryName(country,language)}</strong>
                    {quizChoices.explanation[language]}
                  </div>
                )}
                {quizStatus === "correct" ? <button className="primary-action next-action" onClick={nextCountry}><span className="action-star"><Star size={17} weight="fill" /></span><span>{nextLabel}</span><ArrowRight size={20} weight="bold" /></button> : <button className="primary-action" onClick={() => openMode("explore")}><span className="action-star"><Sparkle size={17} weight="fill" /></span><span>{t.exit}</span><ArrowRight size={20} weight="bold" /></button>}
                {!reviewing && quizStatus==='wrong' && <div className="card-footnote">{ko?'틀린 문제 다시 풀기에 담았어요.':'Saved for review.'}</div>}
              </>
            )}
          </aside>
        </div>


        </>}
      </main>
      <div className="live-region sr-only" aria-live="polite">{announcement}</div>
      {postcardItem&&<PostcardViewer item={postcardItem} language={language} onClose={()=>setPostcardItem(null)}/>}
    </div>
  );
}

export { App };
