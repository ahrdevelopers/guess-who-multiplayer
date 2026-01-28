var CGameSingleWithBot = function(oData){

    CGameSingle.call(this, oData);

};

CGameSingleWithBot.prototype = Object.create(CGameSingle.prototype);

CGameSingleWithBot.prototype._startGame = function(){
    this._initCharacters();
    this._oEndPanel.addEventListener(ON_BACK_MENU, this.onExit, this);
    this._oEndPanel.addEventListener(ON_CHECK, this.checkBoard, this);
    this._oEndPanel.addEventListener(ON_RESTART, this.onConfirmRestart, this);
    
    this._oInterface.setOpponentIcon(s_oSpriteLibrary.getSprite('player_icon'));
    
    s_oInterface.setPlayersInfo(s_oNetworkManager.getPlayerNickname(), s_oNetworkManager.getBotName());
};

CGameSingleWithBot.prototype.onPlayerAsking = function(iCurQuestion,iQuestionIndex){
    this._oThinking.show();
    this._oThinking.setMsg(this._aPlayerQuestions[iCurQuestion].question);
    
    setTimeout(function(){
        s_oGame.playerAskQuestion(iCurQuestion,iQuestionIndex);
    },TIME_CPU_QUESTION + Math.random()*TIME_CPU_QUESTION);
};

CGameSingleWithBot.prototype.playerAskQuestion = function(iCurQuestion,iQuestionIndex){
    //this._oThinking.setMsg(TEXT_THINKING);
    this._oThinking.hide();
    
    var aCharacters = s_oGuessSettings.getCharacterLinked(iQuestionIndex);
    var bFound = this.checkIfCharacterInArray(this._iOpponentCharacter,aCharacters);

    var iNumSelectable = this.findDeselectedCharacter();

    var iNumCharacterDeselected = 0;
    if(bFound){
        for(var k=0;k<this._aOpponentCharacters.length;k++){
            if( this.checkIfCharacterInArray(k,aCharacters) === false && this._aOpponentCharacters[k].isUnselectable() === false ){
               this._aOpponentCharacters[k].unselect();
               iNumCharacterDeselected++;

            }
        }
    }else{
        for(var k=0;k<aCharacters.length;k++){
            if(this._aOpponentCharacters[aCharacters[k]].isUnselectable() === false){
                this._aOpponentCharacters[aCharacters[k]].unselect();
                iNumCharacterDeselected++;
            }
        }
    }

    var iPerc = (iNumCharacterDeselected * 100)/iNumSelectable;

    if(iPerc > 60){
        this._oInterface.showEncouragement(TEXT_ENCOURAGEMENT_3);
        this._iScore += 100;
    }else if (iPerc > 40){
        this._oInterface.showEncouragement(TEXT_ENCOURAGEMENT_2);
        this._iScore += 40;
    }else if(iPerc > 26){
        this._oInterface.showEncouragement(TEXT_ENCOURAGEMENT_1);
        this._iScore += 10;
    }

    this._oInterface.refreshScore(this._iScore);

    //REMOVE THIS QUESTION FROM LIST
    this._aPlayerQuestions.splice(iCurQuestion,1);

    setTimeout(function(){
        s_oGame._oThinking.show();
        s_oGame._oThinking.setMsg(TEXT_THINKING);
        s_oGame.checkNextRound();
    }, TIME_CPU_QUESTION + Math.random()*TIME_CPU_QUESTION);
};

CGameSingleWithBot.prototype.checkNextRound = function(){
    if(this.checkIfPlayerWins()){
        this._win();
    }else{
        var oParent = this;
        setTimeout(function(){oParent.cpuAskQuestion()},TIME_CPU_QUESTION + Math.random()*TIME_CPU_QUESTION);
    }
};



CGameSingleWithBot.prototype._gameOver = function(){  
    playSound("gameover",1,false);

    this._oThinking.hide();
    
    this._oEndPanel.show(TEXT_LOSE,TEXT_CPU_CHARACTER,this._iOpponentCharacter,this._iScore);
    this._oEndPanel.changeOpponentName(s_oNetworkManager.getBotName() + "\n"+ TEXT_CHARACTER);
    
    $(s_oMain).trigger("end_level",1);
    
};

CGameSingleWithBot.prototype._win = function(){
    playSound("win",1,false);

    this._iScore += 500;
    this._oInterface.refreshScore(this._iScore);

    this._oThinking.hide();

    this._oEndPanel.show(TEXT_WIN,TEXT_CPU_CHARACTER,this._iOpponentCharacter,this._iScore);
    this._oEndPanel.changeOpponentName(s_oNetworkManager.getBotName() + "\n"+ TEXT_CHARACTER);

};

CGameSingleWithBot.prototype._onConfirmRematch = function(){   
    $(s_oMain).trigger("show_interlevel_ad");
    
    this._oEndPanel.changeMessage(TEXT_WAIT_OPPONENT);
    this._oEndPanel.hideButtons();
    

    var iTime = randomFloatBetween(200, 2000);
    
    //////DECIDE IF BOT WANT REMATCH GAME. IT SETS THAT ACCEPT MORE FREQUENTLY THEN REFUSE
    var bRematchAcceptedFromBot = Math.random() > 0.33 ? true : false;
    
    //////SIMULATE THINKING
    if(bRematchAcceptedFromBot){
        if(Math.random()> 0.4){
            setTimeout(function(){
                s_oGame._rematch();
            }, iTime);
        } else {
            s_oGame._rematch();
        }
    }else {
        if(Math.random()> 0.4){
            setTimeout(function(){
                s_oGame.onBotRefuseRematch();
            }, iTime);
        } else {
            s_oGame.onBotRefuseRematch();
        }
    }
};

CGameSingleWithBot.prototype.onBotRefuseRematch = function(){ 
    this._oEndPanel.changeMessage(TEXT_OPPONENT_LEFT);
    this._oEndPanel.hideRestartButton();
    this._oEndPanel.centerRemainingButtons();
};

CGameSingleWithBot.prototype._rematch = function(){
    this._oEndPanel.hide();

    s_oGame.restart();
    
    if(this._iActivePlayer === 1){
        this._oInterface.update(s_oNetworkManager.getPlayerNickname(), this._oSpriteX);
        this._oThinking.hide();
    }else {
        this._oInterface.update(s_oNetworkManager.getBotName(), this._oSpriteO);
        this._oThinking.show();
    }
};